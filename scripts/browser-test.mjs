import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const c=JSON.parse(readFileSync('catalog.json','utf8')),browser=await chromium.launch({headless:true});
try{
 for(const e of c.sets){
  const b=JSON.parse(readFileSync(e.data_path,'utf8')),page=await browser.newPage({viewport:{width:375,height:812}}),errors=[];
  page.on('pageerror',x=>errors.push(String(x)));await page.route(/^https?:/,r=>r.abort());
  await page.goto(pathToFileURL(resolve('dist',e.path)).href);
  await page.locator('#start').click();assert.equal(await page.locator('#submit').isDisabled(),true);
  assert.equal(await page.locator('#options button').count(),4);
  for(let i=0;i<b.count;i++){
   await page.locator('#options button').nth(b.questions[i].answer_index).click();await page.locator('#submit').click();
   if(i===0&&b.count>1){await page.reload();assert.match(await page.locator('#counter').textContent(),/第 2 \/ /);assert.equal(await page.locator('#submit').isDisabled(),true)}
  }
  assert.equal(await page.locator('#right').textContent(),String(b.count));assert.equal(await page.locator('#wrong').textContent(),'0');assert.equal(await page.locator('#skipped').textContent(),'0');
  await page.locator('#mistakes').click();assert.equal(await page.locator('.review-item').count(),0);
  await page.locator('#restart').click();await page.locator('#start').click();
  await page.keyboard.press(String((b.questions[0].answer_index+1)%4+1));await page.keyboard.press('Enter');
  if(b.count>1){await page.evaluate(key=>{const x=JSON.parse(sessionStorage.getItem(key));x.start=Date.now()-12000000;x.deadline=x.start+(x.deadline-JSON.parse(sessionStorage.getItem(key)).start);sessionStorage.setItem(key,JSON.stringify(x))},b.legacy.storage_key);await page.reload();assert.equal(await page.locator('#wrong').textContent(),'1');assert.equal(await page.locator('#skipped').textContent(),String(b.count-1));}
  assert.equal(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1),true);assert.deepEqual(errors,[]);await page.close();console.log('BROWSER PASS',e.id);
 }
 const home=await browser.newPage({viewport:{width:1280,height:800}});await home.goto(pathToFileURL(resolve('dist/index.html')).href);assert.equal(await home.locator('article').count(),c.sets.length);await home.locator('#stage').selectOption(c.sets[0].stage);assert.equal(await home.locator('article:visible').count(),c.sets.filter(e=>e.stage===c.sets[0].stage).length);await home.locator('#search').fill('NO_MATCH_9813');assert.equal(await home.locator('article:visible').count(),0);await home.close();
}finally{await browser.close()}
