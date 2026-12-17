'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {open}=require('./browser.cjs');
const answers=[
 [['L2','17'],['12','5'],['BC','19'],['12','78'],['B','1.2'],['повторить замер'],['We stopped because the hydraulic oil was too hot.']],
 [['B2','12'],['BC','22'],['M','патрубок наддува'],['X9','86'],['сухое сцепление','240'],['6','оставить открытой'],['We replaced the hose, but the clutch is still slipping.']],
 [['K2','0,8'],['манжета','64'],['втулка','0.56'],['T G C R'],['150','122'],['0.1','закрыть заявку'],['Did you say 14 or 40 millimeters?']]
];
(async()=>{
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:820}});
 try{
   page.setDefaultTimeout(10000);
   const go=i=>page.evaluate(i=>new Promise(resolve=>{
     const d=i===null?'pro':'pro-shift-'+i;
     if(location.hash==='#career/'+d){renderRoute();resolve();return}
     addEventListener('hashchange',()=>resolve(),{once:true});Lab.route('career',d);
   }),i);
   await go(0);
   assert.equal(await page.locator('[data-ps-start]').count(),0,'Вход без зачёта');
   // Only prerequisite scores are fixtures, based on the original 3.7 schema.
   const start=await page.evaluate(()=>{
     const pre=Object.fromEntries(Pro.status().desk.filter(t=>t.i===0||t.capstone).map(t=>[t.key,
       {at:Date.now(),touch:Date.now(),due:Date.now()+Lab.day,level:1,solo:true,help:false,draft:null}]));
     Lab.set('pro',pre);
     return Date.now();
   });
   const clock=offset=>page.evaluate(t=>{Date.now=()=>t},start+86400000*offset);
   await clock(0);await go(2);
   assert.equal(await page.locator('[data-ps-start]').count(),0,'Перескок через смену');
   await go(0);
   await page.click('[data-ps-start]');
   await page.fill('[data-ps-input="0"]','<img src=x>');
   await page.click('.ps-form [type=submit]');
   assert.equal(await page.locator('.ps-msg').innerText().then(s=>s.length>0),true);
   await page.fill('[data-ps-input="1"]','-17');
   await page.click('.ps-form [type=submit]');
   await page.reload();await page.waitForSelector('.ps-reason');
   await clock(0);
   assert.equal(await page.locator('.ps-reason img').count(),0);
   assert.equal(await page.locator('[data-ps-input="1"]').inputValue(),'-17');
   const play=async i=>page.evaluate(({answers,i})=>{
     const $=q=>document.querySelector('#root '+q);
     const check=(x,what)=>{if(!x)throw Error('Смена '+i+' · '+what)};
     const submit=()=>$('.ps-form [type=submit]').click();
     const enter=values=>values.forEach((v,j)=>{
       const el=$('[data-ps-input="'+j+'"]');
       check(el,'поле '+j);
       el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
     });
     const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'ширина');
     const archive=()=>Lab.get('certPractice',{})[proShifts[i].id].archive;
     for(const [k,values] of answers.entries()){
       fit();
       if(i===0&&k===0){
         submit();check($('.ps-msg').textContent,'неверное исправление');
         enter(values);submit();check(archive()[0][1]==='-17','потерян первый ответ');continue;
       }
       if(i===1&&k===3)$('[data-ps-skip]').click();
       else{
         if(k===6)enter([['We did not stop because the oil was too hot.','We replaced the hose but the clutch is not slipping.','Did you say 14 or 40 bar?'][i]]);
         else if(i===1&&k===5)enter(['6','закрыть заявку']);
         else enter(values);
         submit();
       }
       fit();
       check(archive().length===k+1,'Порядок решений');
       if(k===6||i===1&&(k===3||k===5)){
         check($('.ps-reason:not(.ps-ok)'),'ошибочный ответ получил зачёт');
         enter(values);
       }else check($('.ps-ok'),'ответ '+values);
       submit();
     }
     check($('[data-ps-export]'),'Нет отчёта');fit();
     check(!!$('.ps-warn')===(i===1),'вывод о приёмке');
     return $('.ps-start h1').textContent;
   },{answers:answers[i],i});
   assert.match(await play(0),/^5 из 7/);
   await go(1);assert.equal(await page.locator('.ps-warn').count(),1);
   await clock(7);await go(1);
   assert.equal(await page.locator('.ps-warn').count(),0);
   await page.click('[data-ps-start]');
   assert.match(await play(1),/^4 из 7/);
   await page.setViewportSize({width:1280,height:820});await go(2);
   await page.click('[data-ps-start]');
   await clock(30);assert.match(await play(2),/^6 из 7/);
   const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-ps-export]')]);
   assert.match(fs.readFileSync(await file.path(),'utf8'),/Досрочно/,'Ранний старт замаскирован поздним завершением');
   await page.evaluate(()=>{
     const json=JSON.stringify(backupTools.backup()),expect=JSON.stringify(Lab.get('certPractice',{}));
     for(const corrupt of [
       o=>o.certPractice.loader.archive[0]=['wrong length'],
       o=>o.certPractice.truck.started=-5,
       o=>delete o.certPractice.truck,
       o=>o.certPractice.loader.review=true,
       o=>delete o.pro
     ]){
       const b=JSON.parse(json);corrupt(b.data);
       let failed=false;try{backupTools.parseBackup(JSON.stringify(b))}catch{failed=true}
       if(!failed)throw Error('Недействительная история принята');
     }
     backupTools.restore({});backupTools.restore(backupTools.parseBackup(json).data);
     if(JSON.stringify(Lab.get('certPractice',{}))!==expect)throw Error('Потеря попыток');
   });
   await go(null);assert.equal(await page.locator('a.ps-card').count(),3);
   await go(0);assert.equal(await page.locator('.ps-result').count(),7);
   assert.deepEqual(errors,[]);
   console.log('Контрольные смены · 3 машины, 21 решение, первые ответы, коррекция, паузы 7/30 дней по тестовым часам, восстановление и отчёт.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
