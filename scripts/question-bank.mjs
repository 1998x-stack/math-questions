#!/usr/bin/env node
// Check all sets against their published HTML; --write-missing never overwrites.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {auditCatalog,auditEntry,makeBank} from './question-bank-lib.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const args=process.argv.slice(2);
if(args.some(x=>!['--check','--write-missing'].includes(x))||args.length>1)throw Error('Usage: node scripts/question-bank.mjs [--check|--write-missing]');
const write=args[0]==='--write-missing';
const catalog=JSON.parse(read('catalog.json'));
auditCatalog(catalog);
let count=0,images=0;const ids=new Set(),keys=new Set(),pending=[];
for(const e of catalog.sets){
  const html=read(e.path),dest=resolve(root,e.data_path);
  const missing=!existsSync(dest);
  if(missing&&!write)throw Error('Missing bank file '+e.data_path);
  const bank=missing?makeBank(e,html):JSON.parse(read(e.data_path));
  const result=auditEntry(e,html,bank);
  for(const q of bank.questions){if(ids.has(q.id))throw Error('Duplicate global question id '+q.id);ids.add(q.id)}
  if(keys.has(bank.legacy.storage_key))throw Error('Duplicate storage key');keys.add(bank.legacy.storage_key);
  if(missing)pending.push({dest,bank});
  count+=result.count;images+=result.images;console.log('PASS',JSON.stringify(result));
}
for(const {dest,bank} of pending){mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,JSON.stringify(bank,null,2)+'\n',{flag:'wx'});}
console.log('PASS '+catalog.sets.length+' sets / '+count+' questions / '+images+' inline images; '+pending.length+' new bank files');
console.log('Structural parity only; mathematical, rights and browser checks are separate.');
