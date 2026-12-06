/* Deterministic legacy extractor; never executes question-source JavaScript. */
function assert(ok,msg){if(!ok)throw new Error(msg)}

function parseLegacyArray(src){
  // Restricted grammar: literals, arrays, interpolated literals and P/M/D helpers. No eval.
  let i=0;const ws=()=>{while(/\s/.test(src[i]??"")&&i<src.length)i++};
  const eat=c=>{ws();assert(src[i]===c,"Expected "+c+" at "+i);i++};
  function quoted(){
    const quote=src[i++];let out="";
    while(i<src.length){const ch=src[i++];if(ch===quote)return out;
      if(ch==="\\"){const x=src[i++];const map={n:"\n",r:"\r",t:"\t",b:"\b",f:"\f",v:"\v","\\":"\\","'":"'","\"":"\"","`":"`","$":"$"};assert(Object.hasOwn(map,x),"Unsupported escape at "+i);out+=map[x];continue}
      if(quote==="`"&&ch==="$"&&src[i]==="{"){i++;out+=String(value());eat("}");continue}
      out+=ch;
    }throw Error("Unterminated string");
  }
  function value(){
    ws();const ch=src[i];
    if(ch==="'"||ch==='"'||ch==="`")return quoted();
    if(ch==="["){i++;const a=[];ws();if(src[i]!=="]"){while(true){a.push(value());ws();if(src[i]!==",")break;i++;ws();if(src[i]==="]")break}}eat("]");return a}
    const m=src.slice(i).match(/^\d+/);if(m){i+=m[0].length;return Number(m[0])}
    if(["P","M","D"].includes(ch)){i++;eat("(");const args=[value()];ws();while(src[i]===","){i++;args.push(value());ws()}eat(")");
      if(ch==="P"){assert(args.length===3&&Number.isInteger(args[0])&&Number.isInteger(args[1])&&typeof args[2]==="string","Invalid P helper");return '<span class="math prod"><span class="limits"><span class="up">'+args[1]+'</span><span class="pi">∏</span><span class="down">n='+args[0]+'</span></span><span>'+args[2]+'</span></span>'}
      assert(args.length===1&&typeof args[0]==="string","Invalid helper");return '<span class="'+(ch==="M"?"math":"display")+'">'+args[0]+'</span>';
    }throw Error("Unsupported expression at "+i);
  }
  const a=value();ws();assert(i===src.length&&Array.isArray(a),"Trailing/invalid array input");return a;
}

function extract(html){
  const a=html.indexOf("const qs="),b=html.indexOf("const TOTAL=",a);
  assert(a>=0&&b>a&&html.indexOf("const qs=",a+1)<0,"Question block not unique");
  const raw=html.slice(a+9,b).trim();assert(raw.endsWith(";"),"Missing array terminator");
  const expr=raw.slice(0,-1);
  let rows;try{rows=JSON.parse(expr)}catch{rows=parseLegacyArray(expr)}
  const m=html.slice(b).match(/^const TOTAL=qs\.length, DURATION=(\d+)\*60\*1000, KEY=['"]([a-z0-9:-]+)['"];/);
  assert(m,"Missing engine metadata");
  return {rows,minutes:Number(m[1]),storage_key:m[2]};
}

function validateRow(row,i){
  assert(Array.isArray(row)&&row.length===5,"Invalid tuple "+i);
  const [label,prompt,opts,answer,explanation]=row;
  assert([label,prompt,explanation].every(x=>typeof x==="string"&&x.trim()),"Empty text "+i);
  assert(Array.isArray(opts)&&opts.length===4&&opts.every(x=>typeof x==="string"&&x.trim()),"Invalid options "+i);
  const norm=x=>x.normalize("NFKC").replace(/\s+/g," ").trim();
  assert(new Set(opts.map(norm)).size===4,"Duplicate option "+i);
  assert(Number.isInteger(answer)&&answer>=0&&answer<=3,"Invalid answer "+i);
}

function makeBank(entry,html){
  const {rows,minutes,storage_key}=extract(html);
  assert(rows.length===entry.count&&minutes===entry.minutes,"Catalog mismatch "+entry.id);
  const questions=rows.map((row,i)=>{
    validateRow(row,i+1);
    const [label,prompt_html,options_html,answer_index,explanation_html]=row;
    const mark=label.match(/(?:^| · )(原卷第 .+)$/);
    return {id:entry.id+"-q"+String(i+1).padStart(3,"0"),ordinal:i+1,label,source_ref:mark?mark[1]:null,prompt_html,options_html,answer_index,explanation_html};
  });
  return {schema_version:1,id:entry.id,version:entry.version,title:entry.title,stage:entry.stage,grade:entry.grade,curriculum:entry.curriculum,topic:entry.topic,difficulty:entry.difficulty,description:entry.description,source_type:entry.source_type,source:entry.source,minutes:entry.minutes,count:entry.count,content_format:"legacy-rendered-html-v1",legacy:{path:entry.path,storage_key},questions};
}

function tuples(bank){return bank.questions.map(q=>[q.label,q.prompt_html,q.options_html,q.answer_index,q.explanation_html])}

function auditEntry(entry,html,bank){
  const expected=makeBank(entry,html);
  assert(JSON.stringify(bank)===JSON.stringify(expected),"Structured data drift: "+entry.id);
  assert(JSON.stringify(tuples(bank))===JSON.stringify(extract(html).rows),"Tuple roundtrip mismatch "+entry.id);
  return {id:bank.id,count:bank.count,minutes:bank.minutes,images:bank.questions.reduce((n,q)=>n+[q.prompt_html,...q.options_html,q.explanation_html].reduce((s,t)=>s+(t.match(/<img\b/g)||[]).length,0),0)};
}

function auditCatalog(catalog){
  assert(catalog.schema_version===1&&Array.isArray(catalog.sets)&&catalog.sets.length>0,"Invalid catalog");
  for(const key of ["id","path","data_path"]){
    assert(catalog.sets.every(e=>typeof e[key]==="string"&&e[key].length),"Missing "+key);
    assert(new Set(catalog.sets.map(e=>e[key])).size===catalog.sets.length,"Duplicate "+key);
  }
  for(const e of catalog.sets){
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id),"Invalid id");
    assert(/^questions\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.html$/.test(e.path),"Unsafe HTML path");
    assert(e.data_path==="bank/sets/"+e.id+".json","Unsafe data path");
  }
}

export {parseLegacyArray,extract,validateRow,makeBank,tuples,auditEntry,auditCatalog};
