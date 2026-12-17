'use strict';
const path=require('node:path');
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');
// Independent control amounts in display order. Last value is the amended quote.
const expected=[
 [[37,69,77],[45,77,85]],
 [[9,3,48,48],[8,2,32,48]],
 [[18,66,74,62],[18,66,74,69]],
 [[2,3.5,201,281],[2.5,4.5,237,337]],
 [[5,150,138,162],[6,180,156,180]],
 [[60,220,200,210],[60,220,200,230]],
 [[250,190,230],[250,190,210]],
 [[180,280,270,265],[180,280,270,275]]
];
(async()=>{
 const {page:p,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
  if(!await p.evaluate(()=>!!window.ProModules?.estimate)){
   if(packed)throw Error('Смета не встроена в автономную версию');
   await p.evaluate(()=>{window.ProModules??={}});
   await p.addStyleTag({path:path.resolve(__dirname,'../pro-estimate.css')});
   await p.addScriptTag({path:path.resolve(__dirname,'../pro-estimate.js')});
  }
  const tasks=await p.evaluate(()=>ProModules.estimate.tasks);
  assert.equal(tasks.length,expected.length);
  assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
  for(const width of [360,1280]){
   await p.setViewportSize({width,height:840});
   const done=await p.evaluate(({expected,width})=>{
    const mod=ProModules.estimate,box=document.getElementById('root');
    let passes=0;
    for(let i=0;i<expected.length;i++)for(let b=0;b<=1;b++){
     const id=mod.tasks[i].id,answers=expected[i][b];
     const check=(ok,what)=>{if(!ok)throw Error([id,b,width,what].join(' · '))};
     let draft={id,b,stage:3,sku:0,pick:0,values:['<svg onload=oops>'],offers:[0,0,2]},hints=0,finished=0;
     const mount=()=>mod.render(box,i,{
      draft,save:value=>{check(JSON.stringify(value).length<8192,'слишком большой черновик');draft=JSON.parse(JSON.stringify(value))},
      hint:()=>hints++,finish:note=>{check(note.length>10,'нет итога');finished++}
     });
     const node=s=>{const item=box.querySelector(s);check(item,s);return item};
     const click=s=>node(s).click();
     const input=(n,value)=>{const el=node('[data-pe-input="'+n+'"]');el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}))};
     const fit=part=>check(document.documentElement.scrollWidth<=innerWidth+1,'переполнение '+part);
     const option=k=>click('[data-pe-option="'+k+'"]');
     const submit=()=>click('.pe-submit');
     mount();
     check(!box.querySelector('[onload]'),'HTML из черновика');
     submit();check(!finished,'чужая смета прошла контроль');
     click('.pe-back');
     fit('каталог');
     option(2);option(1);
     check(node('.pe-status').textContent.length>10&&!box.querySelector('.pe-submit'),'неверная совместимость');
     option(0);fit('смета');
     check(draft.stage===1,'нет черновика');
     click('[data-pe-help="0"]');
     check(hints===1&&!node('#pe-hint-0').hidden,'подсказка');
     click('.pe-calc summary');
     const [a,c]=box.querySelectorAll('.pe-calc input');
     a.value='7,5';c.value='0';node('.pe-calc select').value='/';click('.pe-calc button');
     check(node('.pe-calc output').textContent.includes('ноль'),'деление на ноль');
     c.value='3';click('.pe-calc button');
     check(node('.pe-calc output').textContent.includes('2,5'),'вычисление с дробью');
     fit('калькулятор');
     for(const bad of ['', '-1','1e2','€','1,1.1','NaN','0']){
      input(0,bad);submit();
      check(draft.stage===1&&!node('#pe-answer-0').hidden,'некорректный ввод '+bad);
     }
     const last=answers.length-1;
     for(let k=0;k<last;k++)input(k,String(answers[k]).replace('.',width===360?',':'.'));
     mount();
     check(node('[data-pe-input="0"]').value===draft.values[0],'пропал ввод');
     submit();fit('пересчёт');
     check(draft.stage===2,'ошибка контрольной суммы');
     input(last,answers[last]+1);option(0);submit();
     check(draft.stage===2&&!finished,'ошибка суммы засчитана');
     input(last,answers[last]);option(1);submit();
     check(draft.stage===2&&!finished,'неверное решение засчитано');
     mount();
     check(node('[data-pe-option="1"]').getAttribute('aria-pressed')==='true','решение пропало');
     click('.pe-back');check(draft.stage===1&&draft.pick===null,'правка сметы');
     submit();submit();check(draft.stage===2,'пустой выбор засчитан');
     option(0);submit();mount();
     check(draft.stage===3&&!finished,'ранняя выдача зачёта');
     click('.pe-breakdown summary');fit('разбор');
     submit();submit();check(finished===1,'нет однократной выдачи зачёта');
     passes++;
    }
    return passes;
   },{expected,width});
   assert.equal(done,16);
  }
  assert.deepEqual(errors,[]);
  console.log('Сметы · 8 заявок, 16 наборов цен, совместимость, калькулятор, дроби, пересчёт, черновики и однократный зачёт на 360 и 1280 px.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
