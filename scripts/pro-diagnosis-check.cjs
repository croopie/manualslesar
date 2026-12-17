'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const packed=process.argv.includes('--packed');

// Independent inputs including technical synonyms, commas and short commands.
// Order follows the original ten rounds, then twelve blind investigations.
const answers=[
 [['ГЦ стрелы',200],['гидроцилиндр',125]],
 [['патрубок интеркулера',44],['рукав наддува',32]],
 [['проскальзывание сцепления',340],['сухое сцепление',230]],
 [['вкладыш',0.68],['втулка ковша',0.55]],
 [['пух между радиаторами',1.6],['засорение сот',1.3]],
 [['золотник',147],['гидрораспределитель',150]],
 [['ФТОТ',125],['фильтр тонкой очистки',105]],
 [['направляющая суппорта',62],['направляющий палец',46]],
 [['фильтр коробки передач',4.5],['напорный фильтр КПП',3.3]],
 [['манжета поршня',60],['кольцо поршня муфты',73]],
 [['гидронасос',28],['вставка муфты',16]],
 [['гидрораспределитель',22],['поршневая манжета',14]],
 [['вентиляция бака',23],['сетка заборника',28]],
 [['термостат',32],['помпа',21]],
 [['палец шарнира',0.62],['втулка',0.70]],
 [['пластина',0.85],['шайба',0.62]],
 [['клапан переднего хода',1.4],['манжета поршня',1.9]],
 [['байпас',8],['радиатор масла КПП',6]],
 [['трос управления',11],['защитный клапан',9]],
 [['фильтрующий элемент',4],['шланг',5]],
 [['сливной кран',0.6],['пневмошланг',0.4]],
 [['воздушный фильтр',36],['ремень компрессора',29]]
];

(async()=>{
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:840}});
 try{
   const catalog=await page.evaluate(()=>ProCases.map(t=>[t.id,t.rounds.length]));
   assert.equal(catalog.length,15);
   assert.equal(new Set(catalog.map(([id])=>id)).size,15);
   assert.equal(catalog.filter(([,n])=>n===2).length,7);
   assert.equal(catalog.reduce((sum,[,n])=>sum+n,0),answers.length);
   for(const width of [360,1280]){
     await page.setViewportSize({width,height:840});
     const files=[];
     const received=file=>files.push(file);
     page.on('download',received);
     await page.evaluate(({answers,width})=>{
       const {tasks,render}=ProModules.diagnosis;
       let label='Поиск',draft=null,hints=0,finishes=0;
       const check=(ok,why)=>{if(!ok)throw Error(label+' · '+why)};
       const host=document.querySelector('#root');
       const el=q=>host.querySelector(q);
       const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'overflow '+width);
       const press=q=>{
         const b=el(q);
         check(b&&!b.disabled&&b.getClientRects().length,q);b.click();
       };
       const fill=(q,s)=>{check(el(q),q);el(q).value=s;el(q).dispatchEvent(new Event('input'))};
       const run=(i,attempts=0)=>render(host,i,{
         draft:structuredClone(draft),attempts,repeat:!!attempts,
         save:d=>{check(JSON.stringify(d).length<8192,'переполнение черновика');draft=structuredClone(d)},
         hint:()=>hints++,finish:()=>finishes++});
       const request=s=>{fill('#px-query',s);press('.px-ask button')};
       const evidence=k=>press('[data-px-log="'+k+'"]');
       const deny=s=>{
         fill('#px-cause',s);press('.px-proof button');
         check(el('.px-proof .px-alert')?.textContent,'принят неверный диагноз '+s);
       };
       const denyDecision=s=>{
         fill('#px-decision',s);press('.px-control button');
         check(el('.px-control .px-alert')?.textContent,'принято ошибочное решение '+s);
       };
       run(5);
       request('давление');
       check(!el('.px-record')&&host.querySelectorAll('.px-clarify button').length>=2,'неоднозначный запрос выбран сам');
       press('.px-clarify [data-px-request="1"]');
       check(draft.seen[0]===1,'уточнение');
       request('давление после фильтра');
       check(draft.seen.length===1,'дубли записей');
       press('.px-index summary');fit();press('.px-index [data-px-request="0"]');
       check(draft.seen.join('-')==='0-1','опись');
       press('[data-px-help]');press('[data-px-help]');
       check(hints===2&&el('.px-help').textContent.includes('125'),'разбор без учёта помощи');
       draft={n:0,seen:[0,1],evidence:[0,1],initial:'<img src=x>',cause:'гидроцилиндр',
         calc:'200',decision:'закрыть',query:'',mode:'conclusion',help:0};
       run(0);
       check(!el('.px-first img')&&el('[data-px-forward]'),'совместимость старого черновика');
       draft.cause='гидроцилиндр исправен';run(0);
       check(!el('[data-px-forward]')&&el('#px-cause').value===draft.cause,'сохранение спорного ответа для пересмотра');
       draft.seen=[17];run(0);
       check(!el('.px-record'),'повреждённый черновик');
       let base=0;
       for(const [i,t] of tasks.entries()){
         for(const attempts of [0,1]){
           label=t.id+'-'+attempts;
           hints=finishes=0;draft=null;
           run(i,attempts);
           for(const [n,original] of t.rounds.entries()){
             const r=attempts?original.repeat:original;
             const [name,number]=answers[base+n][attempts];
             check(r.value===number,'расчёт карты');
             check(!n||el('.px-history'),'потеряно первое заключение');
             if(t.blind)check(original.repeat.answer!==original.answer&&original.repeat.symptom===original.symptom,'повтор изменил жалобу или сохранил ответ');
             const route=r.paths[width===360?0:r.paths.length-1];
             check(route.length===2&&route[0]!==route[1],'пара доказательств');
             for(const [k,l] of r.logs.entries()){
               request(l.label);
               check(draft.seen[0]===k&&el('.px-record').textContent.includes(l.text),'не тот протокол '+l.label);
             }
             evidence(0);evidence(3);
             check(!el('.px-proof').hidden,'нет формы');
             fill('#px-calc',String(number).replace('.',','));deny(name);
             evidence(0);evidence(3);
             evidence(route[1]);evidence(route[0]);fit();
             deny('не '+name);deny(name+' исправен');deny('исправна '+name);deny('неисправен другой узел или '+name);
             if(base+n===0)deny('утечка');
             deny('псевдо'+name+'овый');deny('поменял '+name+' но это насос');
             if(t.blind)deny(answers[base+n][1-attempts][0]);
             fill('#px-cause',width===360?name:r.answer);fill('#px-calc','');press('.px-proof button');
             check(el('.px-proof .px-alert')?.textContent,'пустое значение');
             fill('#px-calc',String(number).replace('.',','));run(i,attempts);
             press('.px-proof button');
             check(el('#px-decision'),'отклонено '+name+' · '+el('.px-proof .px-alert')?.textContent);
             run(i,attempts);
             for(const bad of ['повторить не надо','не повторять замер','закрыть или оставить открытой','нельзя не закрывать','продолжить работу','презакрыть'])denyDecision(bad);
             const command={close:'можно закрыть заявку',hold:'оставить заявку открытой',repeat:'нужен повторный замер'}[r.verdict];
             fill('#px-decision',command);press('.px-control button');
             check(el('[data-px-forward]'),'не распознана команда '+command);
             check(!finishes,'досрочный зачёт');
             run(i,attempts);
             if(n===t.rounds.length-1){
               press('.px-output summary');
               const report=el('.px-summary').textContent;
               check(report.includes(name)||report.includes(r.answer),'нет формулировки');
               check(report.includes(r.logs[route[0]].text)&&report.includes(r.logs[route[1]].text),'не те доказательства в TXT');
               if(t.rounds.length===2){
                 const prior=attempts?t.rounds[0].repeat:t.rounds[0];
                 check(report.includes(prior.answer)&&report.includes(prior.calc)&&report.includes(prior.after),'потеря первого этапа');
               }
               if(i===14&&attempts===1)press('[data-px-save]');
             }else check(!el('[data-px-save]'),'досрочно доступен отчёт');
             fit();press('[data-px-forward]');
           }
           check(finishes===1&&!hints,'неверный зачёт или непрошеная помощь');
         }
         if(t.blind){
           draft=null;run(i,2);
           request(t.rounds[0].logs[0].label);
           check(el('.px-record').textContent.includes(t.rounds[0].logs[0].text),'не чередуются исходы');
         }
         base+=t.rounds.length;
       }
     },{answers,width});
     const file=files[0]||await page.waitForEvent('download',{timeout:5000});
     page.off('download',received);
     const body=fs.readFileSync(await file.path(),'utf8');
     assert.equal(file.suggestedFilename(),'mechanic-reservoir.txt');
     assert.ok(body.includes('Трещина пневматического шланга')&&body.includes('Ремень привода компрессора'));
   }
   assert.deepEqual(errors,[]);
   console.log('Диагностика · 15 заявок, 22 этапа × 2 версии, синонимы, отклонение отрицаний и совпадений по подстроке, поиск, альтернативные доказательства, TXT, 360 и 1280 px.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
