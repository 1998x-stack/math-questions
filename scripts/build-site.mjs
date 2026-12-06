#!/usr/bin/env node
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,rmSync,renameSync} from 'node:fs';
import {resolve,dirname,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {explorer} from './explorer-lib.mjs';
import {validate,quiz,index,readme,check} from './build-site-lib.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const args=process.argv.slice(2),mode=args[0]||'--check';
check(args.length<=1&&['--check','--write','--dist'].includes(mode),'Usage: node scripts/build-site.mjs [--check|--write|--dist]');
const c=JSON.parse(read('catalog.json'));
check(Array.isArray(c.sets)&&c.sets.every(e=>typeof e.id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id)&&e.data_path==='bank/sets/'+e.id+'.json'),'Unsafe data path');
const b=c.sets.map(e=>JSON.parse(read(e.data_path))),result=validate(c,b);
const tpl=read('.pi/skills/math-quiz-authoring/assets/quiz-template.html'),idx=read('templates/index.html');
const outputs=new Map(c.sets.map((e,i)=>[e.path,quiz(b[i],tpl)]));
outputs.set('index.html',index(c,idx));outputs.set('explorer.html',explorer(b,read('templates/explorer.html'),tpl));outputs.set('README.md',readme(c,read('README.md')));
function walk(dir){if(!existsSync(resolve(root,dir)))return [];return readdirSync(resolve(root,dir),{withFileTypes:true}).flatMap(x=>{const p=dir+'/'+x.name;return x.isDirectory()?walk(p):[p]})}
for(const p of walk('questions').filter(x=>x.endsWith('.html')))check(outputs.has(p),'Unregistered HTML '+p);
for(const p of walk('bank/sets').filter(x=>x.endsWith('.json')))check(c.sets.some(e=>e.data_path===p),'Unregistered bank '+p);
if(mode==='--write'){for(const [p,s] of outputs){const d=resolve(root,p);mkdirSync(dirname(d),{recursive:true});writeFileSync(d,s,'utf8')}}
else for(const [p,s] of outputs)check(existsSync(resolve(root,p))&&read(p)===s,'Generated drift: '+p+'; run --write and review diff');
if(mode==='--dist'){const dest=resolve(root,'dist'),tmp=resolve(root,'.dist-build');rmSync(tmp,{recursive:true,force:true});mkdirSync(tmp,{recursive:true});for(const [p,s] of outputs){if(p==='README.md')continue;const d=resolve(tmp,p);mkdirSync(dirname(d),{recursive:true});writeFileSync(d,s,'utf8')}writeFileSync(resolve(tmp,'catalog.json'),read('catalog.json'));writeFileSync(resolve(tmp,'.nojekyll'),'');rmSync(dest,{recursive:true,force:true});renameSync(tmp,dest)}
console.log('PASS',JSON.stringify(result),'mode='+mode);
console.log('Structural and build reproducibility checks only; math and rights require independent review.');
