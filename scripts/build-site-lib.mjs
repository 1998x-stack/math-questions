import {questionMeta,duplicateAudit,flatten} from './explorer-lib.mjs';

function check(ok,msg){if(!ok)throw Error(msg)}

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}

function safeJson(x){return JSON.stringify(x).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029")}

function fragment(s){
  check(typeof s==="string"&&s.trim()&&s.length<=4000000,"Invalid fragment");
  let depth=0;
  for(const p of s.split(/(<[^<>]*>)/g)){
    if(!p)continue;
    if(/^<span(?: class="(?:display math|math prod|limits|up|pi|down|math|display)")?>$/.test(p)){depth++;continue}
    if(p==="</span>"){check(depth>0,"Unbalanced span");depth--;continue}
    if(p==="<br>")continue;
    if(/^<img class="source-figure" src="data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}" alt="[^"<>\r\n]+">$/.test(p))continue;
    check(!p.includes("<"),"Unsupported or unsafe HTML fragment");
  }
  check(depth===0,"Unbalanced span");return s;
}

function str(x,k){check(typeof x==="string"&&x.trim()&&x.length<=20000,"Invalid "+k)}

function validate(c,banks){
  check(c.schema_version===1&&Array.isArray(c.sets)&&c.sets.length===banks.length&&banks.length>0,"Invalid catalog");
  const sets=new Set(),paths=new Set(),ids=new Set(),keys=new Set();let count=0,images=0;
  for(let i=0;i<banks.length;i++){
    const e=c.sets[i],b=banks[i];
    check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id)&&!sets.has(e.id),"Duplicate/invalid set id");sets.add(e.id);
    check(/^questions\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.html$/.test(e.path)&&!paths.has(e.path),"Duplicate/invalid path");paths.add(e.path);
    check(e.data_path==="bank/sets/"+e.id+".json","Invalid data path");
    for(const k of ["id","title","stage","grade","curriculum","topic","difficulty","description","source_type","source"]){str(e[k],k);check(e[k]===b[k],"Metadata drift "+e.id+" "+k)}
    check(["original","adapted","licensed"].includes(e.source_type),"Invalid source type");
    for(const k of ["version","count","minutes"]){check(Number.isInteger(e[k])&&e[k]>0&&e[k]===b[k],"Invalid/drift "+k)}
    check(e.minutes<=180&&e.count<=200&&b.schema_version===1&&b.content_format==="legacy-rendered-html-v1","Unsupported bank format");
    check(b.legacy?.path===e.path&&typeof b.legacy.storage_key==="string"&&/^[a-z0-9:-]+$/.test(b.legacy.storage_key)&&b.legacy.storage_key.endsWith("v"+e.version)&&!keys.has(b.legacy.storage_key),"Invalid/duplicate state key");keys.add(b.legacy.storage_key);
    check(Array.isArray(b.questions)&&b.questions.length===e.count,"Wrong question count");
    const prompts=new Set();
    for(let j=0;j<b.questions.length;j++){
      const q=b.questions[j];questionMeta(q);str(q.id,"question id");check(q.id.startsWith(e.id+"-q")&&/^[a-z0-9-]+$/.test(q.id)&&!ids.has(q.id)&&q.ordinal===j+1,"Invalid/duplicate question id or order");ids.add(q.id);
      str(q.label,"label");check(!/[<>&]/.test(q.label),"Unsafe label");check(q.source_ref===null||(typeof q.source_ref==="string"&&q.source_ref.trim()),"Invalid provenance");
      check(Array.isArray(q.options_html)&&q.options_html.length===4&&Number.isInteger(q.answer_index)&&q.answer_index>=0&&q.answer_index<4,"Invalid four-option answer");
      const normalized=x=>x.normalize("NFKC").replace(/\s+/g," ").trim();
      for(const f of [q.prompt_html,...q.options_html,q.explanation_html]){fragment(f);images+=(f.match(/<img\b/g)||[]).length}
      check(new Set(q.options_html.map(normalized)).size===4,"Duplicate options");const p=normalized(q.prompt_html);check(!prompts.has(p),"Duplicate question in set");prompts.add(p);count++;
    }
  }
  const duplicatePairs=duplicateAudit(flatten(banks));
  return {sets:sets.size,questions:count,images,duplicatePairs:duplicatePairs.length};
}

function quiz(b,tpl){
  const values={TITLE:esc(b.title),CONTEXT:esc(b.stage+" · "+b.grade+" · "+b.curriculum),DESCRIPTION:esc(b.description)+"<br>来源："+esc(b.source),QUESTIONS_JSON:safeJson(b.questions.map(q=>[q.label,q.prompt_html,q.options_html,q.answer_index,q.explanation_html])),MINUTES:String(b.minutes),COUNT:String(b.count),KEY_JSON:safeJson(b.legacy.storage_key)};
  const tokens=[...new Set([...tpl.matchAll(/@@([A-Z_]+)@@/g)].map(m=>m[1]))];
  check(tokens.length===Object.keys(values).length&&tokens.every(k=>Object.hasOwn(values,k)),"Template token mismatch");
  return tpl.replace(/@@([A-Z_]+)@@/g,(_,k)=>values[k]);
}

function index(c,template){
  const total=c.sets.reduce((n,e)=>n+e.count,0);
  const opts=key=>[...new Set(c.sets.map(e=>e[key]))].map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");
  const cards=c.sets.map(e=>'<article data-stage="'+esc(e.stage)+'" data-grade="'+esc(e.grade)+'" data-topic="'+esc(e.topic)+'" data-difficulty="'+esc(e.difficulty)+'" data-search="'+esc([e.title,e.stage,e.grade,e.curriculum,e.topic,e.description,e.difficulty].join(" "))+'"><div class="tag">'+esc([e.stage,e.grade,e.difficulty].join(" · "))+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.description)+'</p><div class="meta"><span>'+e.count+' 题</span><span>'+e.minutes+' 分钟</span><span>'+esc(e.curriculum)+'</span></div><a href="'+esc(e.path)+'">开始练习 <span aria-hidden="true">→</span></a></article>').join("\n");
  const v={SET_COUNT:String(c.sets.length),QUESTION_COUNT:String(total),STAGES:opts("stage"),GRADES:opts("grade"),TOPICS:opts("topic"),DIFFICULTIES:opts("difficulty"),CARDS:cards};
  const tokens=[...new Set([...template.matchAll(/@@([A-Z_]+)@@/g)].map(m=>m[1]))];check(tokens.length===Object.keys(v).length&&tokens.every(k=>Object.hasOwn(v,k)),"Index token mismatch");
  return template.replace(/@@([A-Z_]+)@@/g,(_,k)=>v[k]);
}

function readme(c,doc){
  const txt=s=>s.replace(/[|]/g,"\\|").replace(/[\r\n]/g," ").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const total=c.sets.reduce((s,e)=>s+e.count,0);
  const table=["| 学段 / 年级 / 教材 | 练习 | 题数 | 限时 | 入口 |","|---|---|---:|---:|---|",...c.sets.map(e=>"| "+txt([e.stage,e.grade,e.curriculum].join(" / "))+" | "+txt(e.title)+" | "+e.count+" | "+e.minutes+" 分钟 | [HTML]("+e.path+") |")].join("\n");
  check(doc.includes("<!-- CATALOG:START -->")&&doc.includes("<!-- CATALOG:END -->"),"README catalog markers missing");
  return doc.replace(/<!-- CATALOG:START -->[\s\S]*?<!-- CATALOG:END -->/,()=>`<!-- CATALOG:START -->\n${table}\n\n当前收录 ${c.sets.length} 套、${total} 题。\n<!-- CATALOG:END -->`).replace(/badge\/sets-\d+-16805b/g,`badge/sets-${c.sets.length}-16805b`).replace(/badge\/questions-\d+-16805b/g,`badge/questions-${total}-16805b`);
}
export {check,esc,safeJson,fragment,validate,quiz,index,readme};
