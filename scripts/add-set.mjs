#!/usr/bin/env node
// Add one new authorized quiz from the Skill's plain-text input. No overwrite.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {check,esc,validate} from './build-site-lib.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const [input,path,permission,...extra]=process.argv.slice(2);
check(input&&path&&permission==='--rights-confirmed'&&!extra.length,'Usage: node scripts/add-set.mjs input.json questions/.../01-topic.html --rights-confirmed');
const d=JSON.parse(readFileSync(input,'utf8')),catalog=JSON.parse(readFileSync(resolve(root,'catalog.json'),'utf8'));
check(typeof d.id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.id)&&Array.isArray(d.questions),'Invalid authoring input');
check(/^questions\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.html$/.test(path),'Invalid path');
const data_path='bank/sets/'+d.id+'.json';check(!existsSync(resolve(root,path))&&!existsSync(resolve(root,data_path)),'Refusing overwrite');
const e={id:d.id,path,title:d.title,count:d.questions.length,minutes:d.minutes,stage:d.stage,grade:d.grade,curriculum:d.curriculum,difficulty:d.difficulty,topic:d.topic,description:d.description,source_type:d.source_type,source:d.source,version:d.version,data_path};
const plain=s=>{check(typeof s==='string'&&s.trim(),'Expected nonempty plain text');return esc(s).replace(/\r?\n/g,'<br>')};
const b={schema_version:1,id:e.id,version:e.version,title:e.title,stage:e.stage,grade:e.grade,curriculum:e.curriculum,topic:e.topic,difficulty:e.difficulty,description:e.description,source_type:e.source_type,source:e.source,minutes:e.minutes,count:e.count,content_format:'legacy-rendered-html-v1',legacy:{path:e.path,storage_key:'math-questions:'+e.id+':v'+e.version},questions:d.questions.map((q,i)=>{check(typeof q.id==='string'&&q.id.startsWith(d.id+'-q'),'Author question ID must start with set ID + -q');check(typeof q.tag==='string'&&typeof q.source_ref==='string'&&q.source_ref.trim(),'Missing provenance');let p=plain(q.prompt);if(q.diagram){check(typeof q.diagram.alt==='string'&&typeof q.diagram.data_uri==='string','Invalid diagram');p+='<img class="source-figure" src="'+q.diagram.data_uri+'" alt="'+esc(q.diagram.alt)+'">'}return {id:q.id,ordinal:i+1,label:q.tag+' · '+q.source_ref,source_ref:q.source_ref,prompt_html:p,options_html:q.options.map(plain),answer_index:q.answer,explanation_html:plain(q.explanation),difficulty:q.difficulty||'待标注',tags:q.tags||[q.tag]}})};
const next={...catalog,sets:[...catalog.sets,e]};const all=catalog.sets.map(x=>JSON.parse(readFileSync(resolve(root,x.data_path),'utf8')));validate(next,[...all,b]);
mkdirSync(resolve(root,'bank/sets'),{recursive:true});writeFileSync(resolve(root,data_path),JSON.stringify(b,null,2)+'\n',{flag:'wx'});writeFileSync(resolve(root,'catalog.json'),JSON.stringify(next,null,2)+'\n');console.log('Added '+e.id+'; run node scripts/build-site.mjs --write, review, test, then commit.');
