'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {open}=require('./browser.cjs');
const base=path.resolve(__dirname,'..');
const context={window:{},Lab:{esc:x=>String(x),shuffle:a=>[...a]}};
vm.createContext(context);
for(const name of ['lessons.js','specialist.js','hydro-lessons.js','field-guide.js','repairs.js'])vm.runInContext(fs.readFileSync(path.join(base,name),'utf8'),context);
const items=context.window.Repairs.items;
assert.equal(items.length,9);
assert.equal(new Set(items.map(x=>x.group)).size,9);
for(const item of items){
 for(const key of ['id','group','title','en','simple','prepare','inspect','control','boundary','question'])assert.ok(item[key]?.length>2,key+' '+item.id);
 assert.equal(item.options.length,3);assert.equal(item.options.filter(x=>x.correct).length,1);
 assert.ok(item.options.every(x=>x.why.length>40));assert.ok(item.facts.length>=3);
 for(const link of item.links){const [section,id]=link.href.slice(1).split('/');const pool=section==='course'?context.window.lessons:section==='guide'?context.window.fieldGuide:[];assert.ok(pool.some(x=>x.id===id),'Broken link '+link.href)}
}
async function main(){
 const {page,browser,errors}=await open(process.argv.includes('--packed')?'mechanic-lab.html':'index.html');
 try{
  await page.evaluate(()=>Lab.route('shift'));
  await page.locator('.sh-repairs[href="#shift/repairs"]').click();
  await page.locator('[data-rp-topic]').first().waitFor();
  assert.equal(await page.locator('[data-rp-topic]').count(),9);
  for(let i=0;i<9;i++){
   await page.locator('[data-rp-topic="'+i+'"]').click();
   assert.ok(await page.locator('[data-rp-check]').isDisabled());
   const correct=items[i].options.findIndex(x=>x.correct),wrong=(correct+1)%3;
   await page.locator('[data-rp-option="'+wrong+'"]').click();await page.locator('[data-rp-check]').click();
   assert.match(await page.locator('.rp-feedback').innerText(),/ошибка/);
   assert.equal(await page.locator('[data-rp-option]:disabled').count(),3);
   await page.locator('.rp-reasons summary').click();assert.equal(await page.locator('.rp-reasons>div').count(),3);
   await page.locator('[data-rp-retry]').click();
   await page.locator('[data-rp-option="'+correct+'"]').click();await page.locator('[data-rp-check]').click();
   assert.match(await page.locator('.rp-good').innerText(),/обосновано/);
  }
  await page.setViewportSize({width:360,height:760});
  for(let i=0;i<9;i++){await page.locator('[data-rp-topic="'+i+'"]').click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile overflow '+i)}
  assert.deepEqual(errors,[]);
  console.log('Repairs: 9 направлений; все ссылки, ошибочные/верные решения, повтор и мобильная ширина проверены.');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
