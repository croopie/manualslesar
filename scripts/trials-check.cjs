'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');

async function main(){
 const {page:p,browser,errors}=await open(process.argv.includes('--packed')?'mechanic-lab.html':'index.html');
 try{
  p.setDefaultTimeout(6000);
  const fit=async label=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label);
  const start=async (n,random)=>{
   await p.evaluate(({n,random})=>{
    const original=Math.random;
    try{
     if(random!==undefined)Math.random=()=>random;
     window.passes=0;
     CareerTrials.render(document.querySelector('#root'),n,()=>window.passes++);
    }finally{Math.random=original}
   },{n,random});
   await fit('Прокрутка в испытании '+n);
   assert.ok(await p.isHidden('.ct-finish'));
  };
  const unfinished=async ()=>{
   assert.ok(await p.isHidden('.ct-finish'));
   assert.equal(await p.evaluate(()=>window.passes),0);
   assert.ok((await p.innerText('.ct-feedback')).trim().length>10);
   await fit('Ошибка в испытании');
  };
  const complete=async ()=>{
   assert.equal(await p.evaluate(()=>window.passes),0);
   assert.ok(await p.isVisible('.ct-feedback.ct-good'));
   await fit('Итоги испытания');
   await p.click('.ct-finish');
   await p.evaluate(()=>document.querySelector('.ct-finish').click());
   assert.equal(await p.evaluate(()=>window.passes),1);
  };
  const act=async (key,n)=>p.click(`[data-ct-${key}="${n}"]`);
  const solveGap=async (seed,period,wrong)=>{
   await start(1,seed);
   const [bore,pin]=await p.locator('.ct-drawing b').allInnerTexts();
   const value=v=>Math.round(parseFloat(v.replace(',','.'))*100);
   const gap=value(bore)-value(pin);
   const result=gap<10?0:gap>30?2:1;
   const enter=async answer=>{await p.fill('.ct-work input',answer);await p.press('.ct-work input','Enter')};
   if(wrong){
    for(const answer of ['','0,2мм','-0.1','0,1,2','999','0']){
     await enter(answer);await unfinished();
    }
    await act('limit',(result+1)%3);
    await enter(String(gap/100));
    await unfinished();
   }
   await act('limit',result);
   await enter((gap/100).toFixed(2).replace('.',period?'.':','));
   await complete();
  };
  assert.equal(await p.evaluate(()=>CareerTrials.names.length),4);
  for(const width of [360,1280]){
   await p.setViewportSize({width,height:760});
   await start(0);
   await p.press('[data-ct-step="1"]','Enter');
   await p.click('.ct-undo');
   assert.equal(await p.locator('.ct-filled').count(),0);
   for(const i of [0,2,1])await act('step',i);
   await p.click('.ct-check');
   await unfinished();
   assert.equal(await p.locator('.ct-filled').count(),1);
   for(const i of [1,2])await act('step',i);
   await p.click('.ct-check');
   const size=Number((await p.innerText('.ct-socket p')).match(/(\d+) мм/)[1]);
   await act('size',size+1);await unfinished();
   await act('size',size-1);await unfinished();
   await act('size',size);await complete();
   await solveGap(undefined,true,true);
   await start(2);
   await p.locator('.ct-photo img').evaluate(img=>img.decode());
   assert.ok(await p.isHidden('.ct-found'));
   assert.ok(await p.isHidden('.ct-source'));
   for(const i of [0,1,3]){await act('tooth',i);await unfinished()}
   const tooth=await p.innerText('[data-ct-tooth="2"]');
   await act('tooth',2);
   assert.ok((await p.innerText('.ct-feedback')).includes('№ '+tooth));
   assert.ok(await p.isVisible('.ct-found'));
   assert.ok(await p.isVisible('.ct-source'));
   assert.ok((await p.innerText('.ct-inspect figcaption')).includes('Public domain'));
   await complete();
   await start(3);
   const rates=(await p.locator('.ct-vessels strong').allInnerTexts()).map(t=>{
    const [v,min]=t.match(/\d+/g).map(Number);return v/min;
   });
   assert.notEqual(rates[0],rates[1]);
   const fast=rates[0]>rates[1]?0:1;
   await act('jar',1-fast);await unfinished();
   await act('jar',fast);
   await act('reason',1);await unfinished();
   await act('reason',2);await unfinished();
   await act('reason',0);await complete();
  }
  // Lower, upper, outside either side. Both boundaries belong to the permitted interval.
  for(const seed of [0,.125,.625,.99])await solveGap(seed,false,false);
  assert.deepEqual(errors,[]);
  console.log('Проверены 4 испытания на 360 и 1280 px, отмена, ошибки, границы зазора и однократное завершение.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
