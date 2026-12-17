'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');

async function main(){
 const {browser,page,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
  // The source modules can also be exercised before building the combined file.
  if(!packed&&!await page.evaluate(()=>typeof CampaignFinals!=='undefined')){
   await page.addStyleTag({path:path.join(__dirname,'../campaign-finals.css')});
   for(const file of ['campaign-finals-early','campaign-finals-late','campaign-finals'])
    await page.addScriptTag({path:path.join(__dirname,'../'+file+'.js')});
  }
  const stats=await page.evaluate(()=>{
   const groups=[campaignEarlyFinals,campaignLateFinals],totals={order:0,evidence:0,choice:0,measure:0};
   if(!groups.every(g=>g.length===10)||new Set(groups.flat().map(t=>t.title)).size!==20)throw Error('Число испытаний');
   for(const t of groups.flat()){
    const check=(ok,msg)=>{if(!ok)throw Error(t.title+' · '+msg)};
    check(t.title&&t.brief&&[2,3].includes(t.rounds.length),'Описание или раунды');
    for(const r of t.rounds){
     check(r.q&&r.why&&Object.hasOwn(totals,r.type),'Нет формулировки или объяснения');
     totals[r.type]++;
     if(r.type==='measure'){
      check(Number.isFinite(r.answer)&&r.unit&&r.hint&&r.given?.length&&r.given.every(v=>v.length===2&&v.every(x=>typeof x==='string'&&x.trim())),'Показания');
     }else{
      const choices=r.type==='order'?r.items:r.options;
      check(choices.length>=3&&new Set(choices).size===choices.length&&choices.every(x=>x.trim()),'Варианты');
      if(r.type==='evidence')check(r.correct.length>=2&&r.correct.length<choices.length&&new Set(r.correct).size===r.correct.length&&r.correct.every(i=>Number.isInteger(i)&&choices[i]),'Индексы доказательств');
     }
    }
   }
   return totals;
  });
  assert.ok(Object.values(stats).every(n=>n>0));
  for(const width of [360,1280]){
   await page.setViewportSize({width,height:820});
   await page.evaluate(width=>{
    const host=document.querySelector('#root'), tasks=[...campaignEarlyFinals,...campaignLateFinals];
    for(const task of tasks){
     let passes=0;
     const check=(ok,msg)=>{if(!ok)throw Error(width+' · '+task.title+' · '+msg)};
     const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1&&el('.cf-body').scrollWidth<=el('.cf-body').clientWidth+1,'Переполнение');
     const el=s=>host.querySelector(s),press=s=>{
       const b=el(s);
       check(b&&!b.disabled&&b.getClientRects().length,'Недоступна кнопка '+s);
       b.click();
     };
     const choose=i=>press('[data-cf-option="'+i+'"]');
     const checkWrong=()=>{
       press('.cf-check');
       check(!passes&&el('.cf-feedback').textContent&&!el('.cf-right'),'Неполный или неверный ответ');
       check(el('.cf-next,.cf-finish').hidden,'Открыт следующий раунд');
       fit();
     };
     CampaignFinals.render(host,task,()=>passes++);
     check(getComputedStyle(el('.cf-options,.cf-given')).display!=='none','Не видны задания');
     check(getComputedStyle(el('.cf-case')).containerType==='inline-size','Не загружены стили');
     for(const [index,r] of task.rounds.entries()){
       check(+el('.cf-stage').dataset.round===index&&el('.cf-stage h3').textContent===r.q,'Неверный раунд');
       const next=el('.cf-next,.cf-finish');
       next.click();check(!passes&&host.contains(next),'Пропуск задания');
       checkWrong();
       if(r.type==='measure'){
        const input=el('.cf-value');
        el('.cf-hint').open=true;
        check(el('.cf-hint p').textContent===r.hint,'Нет подсказки');
        for(const value of ['1,2.3','Infinity','1e3',r.answer+' '+r.unit,String(r.answer+1)]){
          input.value=value;checkWrong();
        }
        input.value=String(r.answer).replace('.',width===360?',':'.');
       }else if(r.type==='order'){
        check([...host.querySelectorAll('[data-cf-option]')].some((b,i)=>+b.dataset.cfOption!==i),'Неслучайный порядок');
        choose(0);press('.cf-undo');
        check(el('.cf-undo').disabled,'Не отменён шаг');
        const wrong=r.items.map((_,i)=>i);
        [wrong[1],wrong[2]]=[wrong[2],wrong[1]];
        wrong.forEach(choose);checkWrong();
        check(host.querySelectorAll('[aria-pressed=true]').length===1,'Потеряна верная часть');
        for(let i=1;i<r.items.length;i++)choose(i);
       }else if(r.type==='evidence'){
        const extra=r.options.findIndex((_,i)=>!r.correct.includes(i));
        choose(extra);r.correct.slice(1).forEach(choose);checkWrong();
        choose(r.correct[0]);check(!passes&&el('.cf-feedback').textContent,'Лишняя отметка');
        choose(extra);choose(r.correct[0]);
       }else{
        choose(1);checkWrong();choose(0);
       }
       press('.cf-check');
       check(el('.cf-right')?.textContent.includes(r.why)&&!next.hidden,'Нет разбора');
       fit();
       check(!passes,'Ранний зачёт');
       const last=index===task.rounds.length-1;
       press(last?'.cf-finish':'.cf-next');
       next.click();
       check(passes===Number(last),'Повторный зачёт');
     }
    }
   },width);
  }
  // Keyboard-only completion with a real decimal measurement.
  const correct=await page.evaluate(()=>{
   const task=[...campaignEarlyFinals,...campaignLateFinals].find(t=>t.rounds.some(r=>r.type==='measure'&&!Number.isInteger(r.answer)));
   const r=task.rounds.find(r=>r.type==='measure'&&!Number.isInteger(r.answer));
   window.finishCount=0;
   CampaignFinals.render(document.querySelector('#root'),{...task,rounds:[r]},()=>window.finishCount++);
   return String(r.answer).replace('.',',');
  });
  await page.fill('.cf-value',correct);
  await page.press('.cf-value','Enter');
  await page.waitForSelector('.cf-finish:visible');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>window.finishCount),1);
  assert.deepEqual(errors,[]);
  console.log('20 испытаний карьеры · проверены раунды, ошибки, повтор, клавиатура, 360 и 1280 px.',stats);
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
