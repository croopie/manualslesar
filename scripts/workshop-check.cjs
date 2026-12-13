'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
async function main(){
 const {page:p,browser,errors}=await open('index.html');
 try{
  p.setDefaultTimeout(6000);
  await p.setViewportSize({width:360,height:800});
  await p.evaluate(()=>Lab.route('workshop','filter'));
  await p.locator('[data-check="1"]').click();
  await p.locator('[data-tool="1"]').click();
  await p.fill('#dx-serial','8194');
  await p.click('.dx-transcribe button');
  assert.ok(await p.isVisible('.dx-transcribe .dx-bad'));
  await p.fill('#dx-serial','5000');
  await p.click('.dx-transcribe button');
  assert.ok(await p.isVisible('.dx-transcribe .dx-confirm'));
  await p.evaluate(()=>Lab.route('workshop','fluid'));
  await p.locator('[data-check="4"]').click();
  await p.locator('[data-tool="4"]').click();
  assert.equal(await p.locator('.dx-figure svg').count(),1);
  await p.locator('[data-act=list]').click();
  await p.locator('[data-start=exam]').click();
  await p.locator('[data-exam-start=transmission]').waitFor();
  // Фиксируем генератор на время старта. Дальше работаем с показаниями из интерфейса.
  const result=await p.evaluate(()=>{
    const root=document.querySelector('#root');
    const $=q=>{const el=root.querySelector(q);if(!el)throw Error(q);return el};
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    const run=()=>Lab.get('exam',null);
    const proofs={transmission:['023','023','01'],mechanics:['01','01','012'],engine:['012','0123','012'],hydraulics:['01','01','012']};
    let total=0;
    for(const [topic,sets] of Object.entries(proofs)){
      for(const [i,set] of [...sets,sets[0]].entries()){
        const seed=[1,600,1400,2][i];
        const random=Math.random;
        try{
          Math.random=()=>seed/4294967296;
          $('[data-exam-start="'+topic+'"]').click();
        } finally{Math.random=random}
        const opened=run().current;
        check(opened.seed===seed,'seed');
        const raw={};
        for(let j=0;j<5;j++){
          $('[data-exam-read="'+j+'"]').click();
          const el=$('[data-exam-proof="'+j+'"]');
          if(set.includes(j))el.click();
          raw[j]=[...el.closest('.dx-reading').querySelector('p').textContent.matchAll(/\d+(?:,\d+)?/g)].map(a=>Number(a[0].replace(',','.')));
        }
        const num=$('#dx-number');
        const answer={transmission:raw[0][0]-raw[0][1],mechanics:raw[1][0]-raw[0][0],engine:raw[1][0]-raw[2][0],hydraulics:raw[0][0]-raw[1][0]}[topic];
        num.value=(i===3?-1:answer).toFixed(2).replace('.',',');
        num.dispatchEvent(new Event('input',{bubbles:true}));
        for(const key of ['cause','action'])$('input[name="'+key+'"][value="'+(i%3)+'"]').click();
        if(i===3){
          $('#dx-exam button[type=submit]').click();
          check(!run().current.closed,'invalid input accepted');
          num.value='999';num.dispatchEvent(new Event('input',{bubbles:true}));
        }
        check(document.documentElement.scrollWidth<=innerWidth+1,'overflow '+topic);
        $('#dx-exam button[type=submit]').click();
        const r=run();total++;
        check(r.current.closed&&r.attempts===total&&r.byTopic[topic].passed===Math.min(i+1,3),topic+' '+i+' '+$('.dx-results').innerText);
        check(!!validExam(r),'JSON invalid');
        const language=$('.dx-english');
        check(language&&language.querySelector('details:not([open])'),'английский в разборе');
        language.querySelector('summary').click();
        check(language.querySelector('details [lang=en]').textContent.length>35,'нет отчёта к случаю');
        check(!root.querySelector('#dx-exam'),'exam still open');
        check(document.documentElement.scrollWidth<=innerWidth+1,'overflow on report '+topic);
      }
    }
    const invalid=run();invalid.current.seen=[7];
    check(!validExam(invalid),'unexpected index');
    return run();
  });
  assert.equal(result.attempts,16);assert.equal(result.passed,12);
  await p.reload();
  assert.equal(await p.locator('.dx-results .dx-bad').count(),1);
  await p.click('[data-exam-start=engine]');
  await p.click('[data-exam-read="0"]');
  await p.click('[data-exam-proof="0"]');
  await p.fill('#dx-number','1,9');
  const draft=await p.evaluate(()=>Lab.get('exam',null));
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>Lab.get('exam',null)),draft);
  assert.equal(await p.inputValue('#dx-number'),'1,9');
  assert.ok(await p.isChecked('[data-exam-proof="0"]'));
  await p.click('[data-exam-skip]');
  await p.click('[data-exam-confirm]');
  assert.equal(await p.evaluate(()=>Lab.get('exam',null).attempts),17);
  assert.deepEqual(errors,[]);
  console.log('Самостоятельная диагностика. 12 вариантов, 4 ошибки, 1 отказ, чтение таблички и восстановление черновика проверены.');
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
