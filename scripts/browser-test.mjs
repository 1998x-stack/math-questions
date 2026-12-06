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
 const home=await browser.newPage({viewport:{width:1280,height:800}});await home.goto(pathToFileURL(resolve('dist/index.html')).href);assert.equal(await home.locator('article').count(),c.sets.length);await home.locator('#stage').selectOption(c.sets[0].stage);assert.equal(await home.locator('article:visible').count(),c.sets.filter(e=>e.stage===c.sets[0].stage).length);await home.locator('#search').fill('NO_MATCH_9813');assert.equal(await home.locator('article:visible').count(),0);assert.equal(await home.locator('#empty').isVisible(),true);await home.locator('#empty-reset').click();assert.equal(await home.locator('article:visible').count(),c.sets.length);assert.equal(await home.locator('#empty').isVisible(),false);await home.setViewportSize({width:375,height:812});assert.equal(await home.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1),true);assert.equal(await home.locator('a[href="explorer.html"]').first().isVisible(),true);await home.close();
 const explorer=await browser.newPage({viewport:{width:375,height:812},acceptDownloads:true});const exErrors=[];explorer.on('pageerror',x=>exErrors.push(String(x)));await explorer.goto(pathToFileURL(resolve('dist/explorer.html')).href);
 const first=JSON.parse(readFileSync(c.sets[0].data_path,'utf8')).questions[0];await explorer.locator('#tag').selectOption(first.tags[0]);assert.ok(Number(await explorer.locator('#pool').textContent())>=1);
 await explorer.locator('#search').fill('NO_MATCH_9813');assert.equal(await explorer.locator('#generate').isDisabled(),true);assert.equal(await explorer.locator('#no-results').isVisible(),true);await explorer.locator('#empty-reset').click();assert.equal(await explorer.locator('#no-results').isVisible(),false);assert.equal(await explorer.locator('#total-bank').textContent(),String(c.sets.reduce((n,e)=>n+e.count,0)));await explorer.locator('#tag').selectOption(first.tags[0]);assert.equal(await explorer.locator('#chips button').count(),1);await explorer.locator('#chips button').click();assert.equal(await explorer.locator('#tag').inputValue(),'');await explorer.locator('#sort').selectOption('easy');assert.equal(await explorer.locator('#legend span').count(),4);await explorer.locator('[data-minutes="30"]').click();assert.equal(await explorer.locator('#minutes').inputValue(),'30');assert.match(await explorer.locator('#pace').textContent(),/预计每题/);assert.equal(await explorer.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1),true);await explorer.setViewportSize({width:1280,height:800});assert.equal(await explorer.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1),true);await explorer.setViewportSize({width:375,height:812});
 await explorer.locator('#count').fill('3');await explorer.locator('#minutes').fill('2');const download=explorer.waitForEvent('download');await explorer.locator('#download').click();assert.equal((await download).suggestedFilename(),'math-custom-quiz.html');
 await explorer.locator('#generate').click();const f=explorer.frameLocator('#quiz-frame');await f.locator('#start').click();assert.match(await f.locator('#counter').textContent(),/第 1 \/ 3/);assert.equal(await f.locator('#submit').isDisabled(),true);for(let i=0;i<3;i++){await f.locator('#options button').nth(0).click();await f.locator('#submit').click()}assert.equal(await f.locator('.review-item').count(),3);assert.equal(Number(await f.locator('#right').textContent())+Number(await f.locator('#wrong').textContent()),3);assert.deepEqual(exErrors,[]);await explorer.close();console.log('BROWSER PASS explorer and custom quiz');
}finally{await browser.close()}
