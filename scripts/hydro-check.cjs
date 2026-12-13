'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
async function main(){
 const {page,browser,errors}=await open();
 try{
  page.setDefaultTimeout(5500);
  await page.evaluate(()=>Lab.route('hydraulics','bench'));
  await page.locator('#hb-lab').waitFor();
  const count=await page.evaluate(()=>{
   const inputs=[...document.querySelectorAll('[data-circuit]')];
   const sum=(a,b)=>Math.abs(a-b)<1e-7;
   let n=0;
   function next(s,i){
    if(i<inputs.length){
     const input=inputs[i];
     for(const option of input.options)next({...s,[input.dataset.circuit]:Number(option.value)},i+1);
     return;
    }
    const m=calculateBench(s);
    if(!Object.values(m).every(v=>typeof v==='boolean'||(Number.isFinite(v)&&v>=-1e-7))||
       m.pump>150.00001||!sum(m.feed+m.bypass,s.flow)||!sum(m.input,m.useful+m.heat)||
       !sum(m.drop,m.pump-m.pressure)||!sum(m.transfer,m.pressure*s.leak/100)||
       (m.stalled&&m.speed!==0)||(!s.mode&&(m.speed>0||m.pressure>0))||
       (m.bypass>1e-6&&!sum(m.pump,150)))throw Error(JSON.stringify({s,m}));
    n++;
   }
   next({},0);
   return n;
  });
  assert.equal(count,5544);
  for(const width of [360,780,930,1200]){
   await page.setViewportSize({width,height:900});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  }
  await page.locator('#hb-mode').selectOption('-1');
  await page.locator('#hb-run').click();
  await page.waitForFunction(()=>document.getElementById('hb-piston').getAttribute('transform')!=='translate(100 0)');
  await page.locator('#hb-mode').selectOption('0');
  assert.ok(await page.locator('#hb-run').isDisabled());
  const result=await page.evaluate(()=>{
   const root=document.querySelector('#root');
   const $=x=>root.querySelector('#hb-'+x);
   const pick=(key,value)=>{$(key).value=String(value);$(key).dispatchEvent(new Event('change'))};
   const submit=value=>{$('number').value=value;root.querySelector('form').requestSubmit()};
   for(const t of benchExperiments){
    pick('lab',t.id);
    for(let attempt=0;attempt<3;attempt++){
     if($('number'))throw Error('Premature unlock '+t.id);
     const a=Object.fromEntries([...root.querySelectorAll('[data-circuit]')].map(el=>[el.dataset.circuit,+el.value]));
     for(const [key,value] of Object.entries(t.goal))pick(key,value);
     if(attempt===0){
      submit('не число');
      if(!$('error').textContent)throw Error('Invalid answer accepted');
      submit('9000');
      if(Lab.get('bench',{}).passed.includes(t.id))throw Error('Wrong answer accepted');
     }else{
      submit(t.value(calculateBench(a),calculateBench({...a,...t.goal})).toFixed(1).replace('.',','));
      if(!root.querySelector('.learn-box.good'))throw Error('Correct answer rejected '+t.id);
     }
     if(attempt<2){
      $('retry').click();
      if(Number($(t.vary).value)===a[t.vary])throw Error('Identical retry');
     }
    }
   }
   const data=Lab.get('bench',{});
   if(!validBench(data)||validBench({...data,passed:['foo']})||validBench({...data,passed:['reverse','reverse']}))throw Error('Invalid record');
   return data;
  });
  assert.equal(result.passed.length,8);assert.equal(result.attempts,24);
  await page.reload();
  assert.equal(await page.locator('#hb-count').innerText().then(s=>s.includes('8 / 8')),true);
  assert.deepEqual(errors,[]);
  console.log('Гидросхемы проверены. Режимов — '+count+', опытов — 8, попыток — 24.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
