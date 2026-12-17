'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');

// Use the same controls as in the full modules. Fixtures unlock prior chapters,
// but do not pre-fill the native assessments of the station under test.
function solveStation(id){
 const [section,key]=id.split('/');
 const root=document.querySelector('.cp-station');
 const fail=message=>{throw Error(id+' · '+message)};
 const find=selector=>root.querySelector(selector)||fail('Нет '+selector);
 const click=selector=>{
   const b=find(selector);
   if(b.disabled||!b.getClientRects().length)fail('Недоступно '+selector);
   b.click();
 };
 const text=(selector,expected)=>{
   const b=[...root.querySelectorAll(selector)].find(x=>!x.disabled&&x.textContent.trim()===expected);
   if(!b)fail('Не найдено «'+expected+'»');
   b.click();
 };
 const fill=(selector,value,evt='input')=>{
   const el=find(selector);
   el.value=value;
   el.dispatchEvent(new Event(evt,{bubbles:true}));
 };
 const early=()=>{
   const b=document.querySelector('[data-station-next]');
   if((b&&!b.disabled&&b.getClientRects().length)||Campaign.nativePassed(Campaign.index.get(id)))fail('Преждевременный зачёт');
 };
 early();
 if(section==='math'){
   click('[data-exam]');
   const tasks=mathTopics.find(x=>x.id===key).tasks;
   const submit=mistake=>{
     const i=Lab.get('math',{}).tests[key];
     fill('#math-answer',String(tasks[i].answer+(mistake?1:0)).replace('.',','));
     find('#math-answer').form.requestSubmit();
   };
   if(key==='add'){submit(true);early();click('[data-another]')}
   for(let n=0;n<3;n++){
     if(n)click('[data-another]');
     submit(false);
     if(n<2)early();
   }
 }else if(section==='a2'){
   const [gap,build,write]=a2Units.find(t=>t.id===key).rows;
   text('.a2-choice',gap.pattern.match(/\{([^}]+)\}/)[1]);
   click('[data-a2="check"]');early();
   click('[data-a2="step-1"]');
   for(const word of build.pattern.replace(/[.?,]/g,'').split('|'))text('.a2-bank button',word);
   click('[data-a2="check"]');early();
   click('[data-a2="step-2"]');
   fill('#a2-write',write.en);
   click('[data-a2="check"]');
 }else if(section==='english'){
   if(key==='reports'){
     const lines=englishPrint.reports[0].en.split(/(?<=[.!?])\s+/);
     lines.forEach((line,i)=>fill('#en-line-'+i,line));
     click('[data-en="check-report"]');
   }else{
     for(let i=0;i<3;i++){
       if(i)click('[data-en="next"]');
       if(key==='phrases'){
         const prompt=find('.en-prompt').textContent;
         const item=englishPrint.topics.flatMap(t=>t.examples).find(x=>x.ru===prompt);
         for(const word of item.en.replace(/[.?!,]/g,'').split(' '))text('[data-en="place"]',word);
         click('[data-en="check"]');
       }else{
         text('[data-en="option"]',englishPrint.dialogs[i].en.split(' — ')[1]);
       }
       if(i<2)early();
     }
   }
 }else if(section==='garage'){
   const parts=garagePrint.find(m=>m.id===key).parts;
   click('[data-ga="test"]');
   for(let n=0;n<parts.length;n++){
     const name=find('.ga-prompt h2').textContent;
     const i=parts.findIndex(p=>p.ru===name);
     click('[data-ga="point-'+i+'"]');
     if(n<parts.length-1){early();click('[data-ga="next"]')}
   }
 }else if(section==='hydraulics'&&!key){
   click('[data-exp="0"]');click('#hyd-prepare');
   fill('#h-flow','20');
   click('#hyd-choice [data-a="0"]');
 }else if(section==='hydraulics'){
   const t=benchExperiments.find(x=>x.id==='reverse');
   fill('#hb-lab',t.id,'change');
   const before=Object.fromEntries([...root.querySelectorAll('[data-circuit]')].map(el=>[el.dataset.circuit,+el.value]));
   for(const [name,value] of Object.entries(t.goal))fill('#hb-'+name,value,'change');
   const answer=t.value(calculateBench(before),calculateBench({...before,...t.goal}));
   fill('#hb-number',answer.toFixed(1).replace('.',','));
   find('#hb-number').form.requestSubmit();
 }else if(section==='damage'){
   for(let i=0;i<5;i++){
     const c=damageAtlas.find(x=>x.src===find('.dm-frame img').getAttribute('src'));
     for(const correct of [c.defect,c.tests[0]]){
       const b=[...root.querySelectorAll('[data-option]')].find(el=>el.lastChild.textContent.trim()===correct);
       if(!b)fail(c.id+' · '+correct);
       b.click();
     }
     if(i<4){early();click('[data-dm-next]')}
   }
 }else if(section==='workshop'&&key==='exam'){
   // Fixed seed picks the mechanics case with a known pin and bore. Read
   // both measurements from its rendered report, then check the repair.
   const random=Math.random;
   try{Math.random=()=>2/4294967296;click('[data-exam-start="mechanics"]')}
   finally{Math.random=random}
   click('#dx-first [name=check][value="0"]');
   click('#dx-first [name=reason][value="0"]');
   click('#dx-first button[type=submit]');click('[data-first-next]');
   const raw=[];
   for(const i of [0,1]){
     root.querySelector('[data-exam-read="'+i+'"]')?.click();
     const sel='[data-exam-proof="'+i+'"]';
     click(sel);
     const row=find(sel).closest('.dx-reading').querySelector('p');
     raw.push(Number(row.textContent.match(/\d+(?:,\d+)?/)[0].replace(',','.')));
   }
   fill('#dx-number',(raw[1]-raw[0]).toFixed(2));
   for(const name of ['cause','action'])click('#dx-exam input[name="'+name+'"][value="0"]');
   click('#dx-exam button[type=submit]');early();
   click('[data-control-jump]');
   click('#dx-control [name=decision][value="0"]');
   click('#dx-control [name=reason][value="0"]');
   click('#dx-control button[type=submit]');
 }else if(section==='workshop'){
   const v=diagnosticCases.find(x=>x.id===key).variants[0];
   for(const i of v.proof){
     click('[data-check="'+i+'"]');click('[data-tool="'+i+'"]');click('[data-proof="'+i+'"]');
   }
   click('[data-act="facts"]');
   click('input[name="cause"][value="0"]');
   click('input[name="answer"][value="'+v.answers.indexOf(v.answer)+'"]');
   click('[data-act="diagnose"]');early();
   click('input[name="action"][value="0"]');
   click('input[name="control"][value="0"]');
   click('[data-act="verify"]');
 }else fail('Неизвестная станция');
 if(!Campaign.nativePassed(Campaign.index.get(id)))fail('Успешная практика не зачтена');
}

async function main(){
 const {page,browser,errors}=await open(process.argv.includes('--packed')?'mechanic-lab.html':'index.html',{viewport:{width:360,height:820}});
 try{
   page.setDefaultTimeout(8000);
   const ids=await page.evaluate(()=>{
     Lab.set('career',{bays:4,active:null,jobs:Career.jobs.map(j=>({id:j.id,level:1,reviews:0,due:Date.now()+86400000}))});
     return [...Campaign.index.values()].filter(j=>!j.lesson).map(j=>j.id);
   });
   assert.equal(ids.length,56);
   const fit=label=>page.evaluate(label=>{
     if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Переполнение на 360 px · '+label);
   },label);
   for(const id of ids){
     await page.evaluate(id=>{
       const j=Campaign.index.get(id);
       const s={cleared:j.chapter,cards:{},active:null,last:null};
       for(const x of Campaign.index.values())if(x.number<j.number)s.cards[x.id]={legacy:true};
       if(!Campaign.begin(s,j))throw Error('Не удалось начать '+id);
       s.active.phase='bench';
       Campaign.save(s);
       Lab.route('career','mission');
     },id);
     await page.waitForSelector('.cp-station');
     assert.equal(await page.innerText('.cp-goal p'),await page.evaluate(id=>Campaign.index.get(id).goal,id),id);
     await fit(id);
     await page.evaluate(solveStation,id);
     await fit(id+' · результат');
     const state=await page.evaluate(()=>Campaign.state());
     assert.equal(state.active.id,id);
     assert.equal(state.active.phase,'bench');
     assert.ok(!state.cards[id],'Зачёт до передачи фразы · '+id);
     if(id==='math/add'){
       await page.reload();
       assert.equal(await page.evaluate(()=>Campaign.state().active.phase),'bench');
     }
     await page.click('[data-station-next]');
     await page.waitForSelector('[data-word]');
     assert.equal(await page.evaluate(()=>Campaign.state().active.phase),'radio');
     await fit(id+' · рация');
   }
   assert.deepEqual(errors,[]);
   console.log('Карьера · все '+ids.length+' практических станций пройдены от встроенного задания до рации на 360 px.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
