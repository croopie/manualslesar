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
    index:0,draft:null,earned:0,hints:0,saves:0,attempts:0,
    mount(i,restart=true){
      const test=this;test.index=i;
      if(restart){test.draft=null;test.earned=test.hints=test.saves=0}
      engine.render(holder,i,{
       draft:structuredClone(test.draft),repeat:test.attempts>0,attempts:test.attempts,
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
  assert.deepEqual(tasks.map(t=>t.id),['roller','gland','intake','keyed-gear','gear-pump','rod-bearing','gear-idler']);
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
    await p.evaluate(i=>{paTest.attempts=innerWidth>1000?1:0;paTest.mount(i)},index);
    await p.waitForSelector('.pa-diagram');
    if(index===0){
      await p.click('.pa-switch');
      assert.equal(await p.getAttribute('.pa-switch','aria-pressed'),'true');
      await p.click('.pa-switch');
      await p.locator('[data-pa-zone="0"]').press('Enter');
    }else{
      const opening=index===5&&width===360?1:0;
      await p.locator('[data-pa-zone="'+opening+'"] circle').last().click();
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
      const reverse=paTest.index===5&&innerWidth===360;
      resume();expect(1);
      if(paTest.draft.reversed!==reverse)throw Error('Потерян порядок болтов');
      item(reverse?1:0);expect(1);
      const hints=paTest.hints;
      item(3);expect(1);
      if(paTest.hints===hints)throw Error('Перебор деталей не учитывается');
      if(!q('.pa-bad').textContent)throw Error('Нет разбора ошибки');
      for(const i of [1,2,3]){
        item(reverse&&i===1?0:i);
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
        item(reverse&&i<2?1-i:i);expect(11-i);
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
      if(new Set(seen).size!==2)throw Error('Одинаковые протоколы');
      expect(13);
      if(q('.pa-form').hidden)throw Error('Скрытый расчёт');
      const input=value=>{
        const field=q('#pa-value');field.value=value;field.dispatchEvent(new Event('input'));
      };
      const verify=()=>click('.pa-verify');
      const negative=()=>{verify();expect(13);if(!q('.pa-message').textContent)throw Error('Нет разбора')};
      for(const wrong of ['','0','-1','1e-2','5 мм','<img>','0..06','1,2.5']){input(wrong);negative()}
      click('.pa-hint');
      q('.pa-tip');
      const readings=[...document.querySelectorAll('.pa-reading')].map(e=>Number(e.textContent.replace(',','.')));
      const protocol=(paTest.index+paTest.attempts)%4;
      const correct=[
        [0.15,0.25,0.1,0.08],[0.04,0.06,0.02,0.07],[2.1,3.6,2.5,3.2],
        [0.05,0.08,0.02,0.01],[2.8,4,3,3.5],[0.06,0.089,0.08,0.032],[0.16,0.07,0.08,0.19]
      ][paTest.index][protocol];
      if(Math.abs(readings[1]-readings[0]-correct)>1e-8)throw Error('Неверные показания');
      input((correct+0.00001).toFixed(5));negative();
      const typed=String(correct).replace('.',paTest.attempts?',':'.');
      input(typed);negative();
      const pass=protocol%2===0;
      click(pass?'#pa-stop':'#pa-pass');negative();
      click(pass?'#pa-pass':'#pa-stop');
      resume();expect(13);
      if(q('#pa-value').value!==typed||!q(pass?'#pa-pass':'#pa-stop').checked)throw Error('Потерян ввод');
      verify();expect(13,true);
      resume();expect(13,true);
      const go=q('.pa-go');
      go.click();go.click();
      if(paTest.earned!==1)throw Error('Проблема итогового зачёта');
    });
   }
  }
  await p.evaluate(()=>{
    // Pre-3.8 draft. Completing the old control must open the new measurement.
    paTest.draft={case:'roller',step:12,passed:true,joined:true,first:0,order:[0,1,3,2]};
    paTest.mount(0,false);
    document.querySelector('.pa-go').click();
    if(!document.querySelector('#pa-value'))throw Error('Нет продолжения черновика 3.7');
    paTest.draft={...paTest.draft,step:13,passed:true,value:'<button>',verdict:'pass'};
    paTest.mount(0,false);
    if(document.querySelector('.pa-go')||!document.querySelector('#pa-value'))throw Error('Ложный зачёт');
    // Independent measurements from four records per model.
    for(const [index,answers] of [
      ['0,15','0,25','0,10','0,08'],['0,04','0,06','0,02','0,07'],
      ['2,1','3,6','2,5','3,2'],['0,05','0,08','0,02','0,01'],
      ['2,8','4','3','3,5'],['0,060','0,089','0,080','0,032'],['0,16','0,07','0,08','0,19']
    ].entries()){
     for(const [n,text] of answers.entries()){
       paTest.attempts=(n+8-index)%4;
       paTest.draft={case:ProModules.assembly.tasks[index].id,step:13,passed:false,joined:true,first:n%2,order:[1,2,3,0],value:text,verdict:n%2?'stop':'pass'};
       paTest.mount(index,false);
       document.querySelector('.pa-verify').click();
       if(!document.querySelector('.pa-go'))throw Error('Ошибка карты '+index+' протокол '+n);
     }
    }
    paTest.draft={case:'roller',step:12,passed:true,order:[0,1,1,2]};
    paTest.mount(0,false);
  });
  assert.equal(await p.locator('[data-pa-part]').count(),4);
  assert.equal(await p.locator('.pa-go').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Семь макетов, 28 замеров · порядок, схема и клавиатура, дефектовка, выбор ремонта, сборка, оба протокола, черновики и зачёт проверены на 360 и 1280 px.');
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1});
