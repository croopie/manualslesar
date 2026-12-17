'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
async function check(){
 const packed=process.argv.includes('--packed');
 const {page:p,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
  p.setDefaultTimeout(7000);
  assert.ok(await p.evaluate(()=>!!window.ProModules?.assembly),'Модуль разборки не подключён');
  await p.evaluate(()=>{
   const engine=ProModules.assembly,holder=document.querySelector('#root');
   window.paTest={
    index:0,draft:null,earned:0,hints:0,saves:0,
    mount(i,restart=true){
      const test=this;test.index=i;
      if(restart){test.draft=null;test.earned=test.hints=test.saves=0}
      engine.render(holder,i,{
       draft:structuredClone(test.draft),
       hint(){test.hints++},
       save(record){
         const copy=JSON.stringify(record);
         if(copy.length>=8192)throw Error('Большой черновик');
         test.draft=JSON.parse(copy);
         test.saves++;
       },
       finish(message){if(!message.trim())throw Error('Пустой отчёт');test.earned++}
      });
    }
   };
  });
  const tasks=await p.evaluate(()=>ProModules.assembly.tasks);
  assert.deepEqual(tasks.map(t=>t.id),['roller','gland','intake','keyed-gear']);
  for(const t of tasks){
    assert.equal(t.parts.length,4);
    assert.equal(new Set(t.parts.map(e=>e[0])).size,4);
    for(const entry of [t.inspect,t.repair,t.fit]){
      const [prompt,options,answers]=entry;
      assert.ok(prompt.length>15);
      assert.equal(new Set(options).size,3);
      assert.equal(answers.length,3);
    }
    assert.deepEqual(t.checks.map(a=>a[1]).sort(),[t.stop,t.pass].sort());
  }
  for(const width of [360,1280]){
   await p.setViewportSize({width,height:850});
   for(let index=0;index<tasks.length;index++){
    await p.evaluate(i=>paTest.mount(i),index);
    await p.waitForSelector('.pa-diagram');
    if(index===0){
      await p.click('.pa-switch');
      assert.equal(await p.getAttribute('.pa-switch','aria-pressed'),'true');
      await p.click('.pa-switch');
      await p.locator('[data-pa-zone="0"]').press('Enter');
    }else{
      await p.locator('[data-pa-zone="0"] circle').last().click();
    }
    assert.equal(await p.evaluate(()=>paTest.draft.step),1);
    await p.evaluate(()=>{
      const q=selector=>{
        const element=document.querySelector(selector);
        if(!element)throw Error('Элемент не найден '+selector);
        return element;
      };
      const click=selector=>q(selector).click();
      const fit=()=>{if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Переполнение при ширине '+innerWidth)};
      const expect=(n,ok=false)=>{
        fit();
        if(paTest.draft.step!==n||paTest.draft.passed!==ok||paTest.earned)throw Error('Неверный этап '+n);
      };
      const resume=()=>paTest.mount(paTest.index,false);
      const item=i=>click('[data-pa-part="'+i+'"]');
      const choice=i=>click('[data-pa-pick="'+i+'"]');
      click('.pa-hint');
      if(!paTest.hints||!q('.pa-tip').textContent)throw Error('Пустая подсказка');
      item(0);expect(1);
      item(3);expect(1);
      if(!q('.pa-bad').textContent)throw Error('Нет разбора ошибки');
      for(const i of [1,2,3]){
        item(i);
        expect(i+1);
        resume();expect(i+1);
      }
      for(const n of [4,5,6]){
        q('.pa-macro');
        choice(1);expect(n);
        choice(2);expect(n);
        choice(0);expect(n,true);
        resume();expect(n,true);
        click('.pa-go');expect(n+1);
      }
      item(0);expect(7);
      for(const i of [3,2,1,0]){
        item(i);expect(11-i);
        resume();expect(11-i);
      }
      const seen=[];
      for(const n of [11,12]){
        const pass=q('[data-pa-pick="0"]').textContent;
        seen.push(pass);
        choice(1);expect(n);
        choice(0);expect(n,true);
        resume();expect(n,true);
        const btn=q('.pa-go');
        btn.click();btn.click();
      }
      if(new Set(seen).size!==2||paTest.earned!==1)throw Error('Проблема итогового зачёта');
    });
   }
  }
  await p.evaluate(()=>{
    paTest.draft={case:'roller',step:12,passed:true,order:[0,1,1,2]};
    paTest.mount(0,false);
  });
  assert.equal(await p.locator('[data-pa-part]').count(),4);
  assert.equal(await p.locator('.pa-go').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Четыре макета узлов · порядок, схема и клавиатура, дефектовка, выбор ремонта, сборка, оба протокола, черновики и зачёт проверены на 360 и 1280 px.');
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1});
