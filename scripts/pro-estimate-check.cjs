'use strict';
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');
// Independent checks in display order. New jobs include a second control for the decision.
const expected=[
 [[37,69,77],[45,77,85]],
 [[9,3,48,48],[8,2,32,48]],
 [[18,66,74,62],[18,66,74,69]],
 [[2,3.5,201,281],[2.5,4.5,237,337]],
 [[5,150,138,162],[6,180,156,180]],
 [[60,220,200,210],[60,220,200,230]],
 [[250,190,230],[250,190,210]],
 [[180,280,270,265],[180,280,270,275]],
 [[72,244,196,36,9],[90,262,196,54,9]],
 [[344,254,32,278,8],[344,254,32,294,8]],
 [[4,192,392,442,15],[4,192,392,542,85]],
 [[120,45,75,0,75],[120,45,75,2,123]],
 [[56,200,11,206,5],[56,200,11,219,8]],
 [[100,128,34,136,4],[100,128,34,144,4]],
 [[30,100,114,164,50],[30,100,126,176,50]],
 [[800,4,660,560,80],[800,4,660,760,200]]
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
  assert.deepEqual(tasks.slice(0,8).map(t=>t.id),['serial','kit','analog','crew','oil','rush','return','pump']);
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
     {
      click('#pe-hint-0 details summary');
      check(node('#pe-hint-0 .pe-formula').textContent.endsWith('= ?'),'второй уровень подсказки');
      fit('формула');
     }
     click('.pe-calc summary');
     const [a,c]=box.querySelectorAll('.pe-calc input');
     a.value='7,5';c.value='0';node('.pe-calc select').value='/';click('.pe-calc button');
     check(node('.pe-calc output').textContent.includes('ноль'),'деление на ноль');
     c.value='3';click('.pe-calc button');
     check(node('.pe-calc output').textContent.includes('2,5'),'вычисление с дробью');
     a.value='1,15';c.value='1,1';node('.pe-calc select').value='*';click('.pe-calc button');
     check(node('.pe-calc output').textContent.endsWith('1,27'),'округление на половине цента');
     a.value='3';c.value='5';node('.pe-calc select').value='-';click('.pe-calc button');
     check(node('.pe-calc output').textContent.endsWith('−2'),'разность с минусом');
     fit('калькулятор');
     for(const bad of ['', '-1','1e2','€','1,1.1','NaN','0']){
      input(0,bad);submit();
      check(draft.stage===1&&!node('#pe-answer-0').hidden,'некорректный ввод '+bad);
     }
     const last=answers.length-1,firstChange=i>=8?last-1:last;
     for(let k=0;k<firstChange;k++)input(k,String(answers[k]).replace('.',width===360?',':'.'));
     click('[data-pe-check="0"]');
     check(node('#pe-answer-0').classList.contains('pe-right')&&draft.stage===1,'отдельная проверка строки');
     mount();
     check(node('[data-pe-input="0"]').value===draft.values[0],'пропал ввод');
     submit();fit('пересчёт');
     check(draft.stage===2,'ошибка контрольной суммы');
     click('.pe-source summary');fit('исходные условия');
     if(i>=8){
      input(firstChange,answers[firstChange]+1);input(last,answers[last]);option(0);submit();
      check(draft.stage===2&&!finished,'первая сумма неверна');
      input(firstChange,answers[firstChange]);input(last,'');submit();
      check(draft.stage===2&&!finished,'решение без обоснования');
      mount();
      check(node('[data-pe-input="'+firstChange+'"]').value===String(answers[firstChange]),'утерян пересчёт');
      const prev=draft;
      draft={...draft,stage:3,pick:0};
      mount();
      check(!box.querySelector('.pe-report'),'подмена этапа');
      draft=prev;
      mount();
     }
     input(last,answers[last]+1);option(0);submit();
     check(draft.stage===2&&!finished,'ошибка суммы засчитана');
     input(last,answers[last]);option(2);submit();
     check(draft.stage===2&&!finished,'последний неверный вариант засчитан');
     const explanation=node('.pe-status').textContent;
     option(1);submit();
     if(i>=8)check(node('.pe-status').textContent!==explanation,'нет индивидуального разбора ошибки');
     check(draft.stage===2&&!finished,'неверное решение засчитано');
     mount();
     check(node('[data-pe-option="1"]').getAttribute('aria-pressed')==='true','решение пропало');
     click('.pe-back');check(draft.stage===1&&draft.pick===null,'правка сметы');
     submit();submit();check(draft.stage===2,'пустой выбор засчитан');
     option(0);submit();mount();
     check(draft.stage===3&&!finished,'ранняя выдача зачёта');
     click('.pe-breakdown summary');fit('разбор');
     check(box.querySelectorAll('.pe-formula').length===answers.length,'формулы итогового отчёта');
     check(!node('.pe-breakdown').textContent.includes('undefined'),'неполная формула');
     submit();submit();check(finished===1,'нет однократной выдачи зачёта');
     passes++;
    }
    return passes;
   },{expected,width});
   assert.equal(done,32);
  }
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('.pe-report')]);
  assert.equal(download.suggestedFilename(),'estimate-rental-2.txt');
  const text=fs.readFileSync(await download.path(),'utf8');
  for(const value of ['Подмена','Изменение условий','760,00 €','200,00 €','Арендовать подходящий погрузчик','К оплате не предъявлять'])assert.ok(text.includes(value),value);
  assert.ok(!text.includes('undefined'));
  const versions=await p.evaluate(()=>{
   const box=document.getElementById('root');
   const start=(attempts,draft=null)=>{
    let saved;
    ProModules.estimate.render(box,10,{attempts,draft,save:o=>saved=o});
    box.querySelector('[data-pe-option="0"]').click();
    return saved.b;
   };
   return [start(0),start(1),start(2),start(3),start(0,{id:'overlap',b:1,stage:0})];
  });
  assert.deepEqual(versions,[0,1,0,1,1]);
  assert.deepEqual(errors,[]);
  console.log('Сметы · 16 заявок, 32 набора цен, выгрузка TXT, обоснование, совместимость, калькулятор, дроби, пересчёт, черновики и однократный зачёт на 360 и 1280 px.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
