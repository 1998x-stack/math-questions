function check(ok,msg){if(!ok)throw Error(msg)}

function questionMeta(q){check(["基础","进阶","挑战","待标注"].includes(q.difficulty),"Invalid difficulty "+q.id);check(Array.isArray(q.tags)&&q.tags.length>=1&&q.tags.length<=12&&q.tags.every(t=>typeof t==="string"&&t.trim()===t&&t.length>0&&t.length<=80&&!/[<>&\r\n]/.test(t))&&new Set(q.tags).size===q.tags.length,"Invalid tags "+q.id)}

function normalized(s){return s.normalize("NFKC").replace(/\s+/g,"").replace(/<span(?: class="(?:display math|math|display)")?>|<\/span>|<br>/g,"")}

function fingerprint(q){return JSON.stringify([normalized(q.prompt_html),q.options_html.map(normalized).sort()])}

function duplicateAudit(rows){const seen=new Map(),pairs=[];for(const q of rows){const f=fingerprint(q),p=seen.get(f);if(p){check(normalized(p.options_html[p.answer_index])===normalized(q.options_html[q.answer_index]),"Conflicting duplicate answers: "+p.id+" / "+q.id);pairs.push([p.id,q.id])}else seen.set(f,q)}return pairs}

function flatten(banks){return banks.flatMap(b=>b.questions.map(q=>{questionMeta(q);return {...q,set_id:b.id,set_title:b.title,stage:b.stage,grade:b.grade,curriculum:b.curriculum,topic:b.topic,source:b.source}}))}

function filterQuestions(rows,filters){const s=(filters.search||"").normalize("NFKC").toLowerCase().trim();return rows.filter(q=>["stage","grade","curriculum","topic","difficulty"].every(k=>!filters[k]||q[k]===filters[k])&&(!filters.tag||q.tags.includes(filters.tag))&&(!s||[q.id,q.label,q.set_title,q.topic,q.tags.join(" "),q.prompt_html.replace(/<img[^>]*>/g," [图] ").replace(/<[^>]*>/g," ")].join(" ").normalize("NFKC").toLowerCase().includes(s)))}

function uniquePool(rows){const seen=new Set();return rows.filter(q=>{const f=fingerprint(q);if(seen.has(f))return false;seen.add(f);return true})}

function sample(rows,n,random=Math.random){const a=uniquePool(rows).slice();check(Number.isInteger(n)&&n>=1&&n<=a.length,"题量超出可用题库");for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));check(j>=0&&j<=i,"Invalid RNG");[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}

function safeJson(x){return JSON.stringify(x).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029")}

function customQuiz(questions,minutes,template,key){check(questions.length>=1&&questions.length<=200&&Number.isInteger(minutes)&&minutes>=1&&minutes<=180,"Invalid quiz configuration");const v={TITLE:"自定义数学练习",CONTEXT:"自主组卷 · "+questions.length+" 题",DESCRIPTION:"随机抽取指定知识点的习题。提交后不可返回；结束后统一评分。",QUESTIONS_JSON:safeJson(questions.map(q=>[q.label,q.prompt_html,q.options_html,q.answer_index,q.explanation_html])),MINUTES:String(minutes),COUNT:String(questions.length),KEY_JSON:safeJson(key)};return template.replace(/@@([A-Z_]+)@@/g,(_,k)=>{check(Object.hasOwn(v,k),"Unknown quiz token");return v[k]})}

function clientLogic(){return [check,normalized,fingerprint,filterQuestions,uniquePool,sample,safeJson,customQuiz].map(f=>f.toString()).join("\n\n")}

function explorer(banks,template,quizTpl){const rows=flatten(banks);duplicateAudit(rows);const v={ROWS_JSON:safeJson(rows),QUIZ_TEMPLATE_JSON:safeJson(quizTpl),EXPLORER_LOGIC:clientLogic()};return template.replace(/@@([A-Z_]+)@@/g,(_,k)=>{check(Object.hasOwn(v,k),"Unknown explorer token "+k);return v[k]})}
export {questionMeta,fingerprint,duplicateAudit,flatten,filterQuestions,uniquePool,sample,customQuiz,explorer};
