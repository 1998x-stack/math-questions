import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLegacyArray,extract,validateRow,makeBank,auditEntry,auditCatalog} from './question-bank-lib.mjs';
test('restricted parser: literals and nested helpers',()=>{
  const raw="['x',D(`a ${P(3,50,'(2n−1)')} b`),[M('1'),'2','3','4'],0,'why']";
  const parsed=parseLegacyArray(raw);
  assert.match(parsed[1],/n=3/);assert.match(parsed[1],/class="up">50/);
  assert.equal(parsed[2][0],'<span class="math">1</span>');
});
test('rejects arbitrary code and trailing statements',()=>{
  assert.throws(()=>parseLegacyArray('[alert(1)]'));
  assert.throws(()=>parseLegacyArray('[1]; evil()'));
});
test('rejects normalized duplicate options and invalid answers',()=>{
  assert.throws(()=>validateRow(['x','y',['A','Ａ','B','C'],0,'z'],1));
  assert.throws(()=>validateRow(['x','y',['a','b','c','d'],4,'z'],1));
});
test('extract and compare exact rows; detect metadata/content drift',()=>{
  const e={id:'demo',path:'questions/topics/math/demo/01-practice.html',data_path:'bank/sets/demo.json',title:'Demo',count:1,minutes:2,version:1,stage:'跨年级',grade:'拓展',curriculum:'不限',topic:'math',difficulty:'基础',description:'Demo',source_type:'original',source:'Demo'};
  const html="const qs=[[\"tag · 原卷第 1 题\",\"<span>1</span>\",[\"1\",\"2\",\"3\",\"4\"],0,\"why\"]];\nconst TOTAL=qs.length, DURATION=2*60*1000, KEY='demo-v1';";
  assert.equal(extract(html).rows.length,1);
  const b=makeBank(e,html);assert.equal(b.questions[0].source_ref,'原卷第 1 题');
  assert.equal(auditEntry(e,html,b).count,1);
  assert.throws(()=>auditEntry(e,html,{...b,minutes:3}));
  assert.throws(()=>auditCatalog({schema_version:1,sets:[e,e]}));
});
