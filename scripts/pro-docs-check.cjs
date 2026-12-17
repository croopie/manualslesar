'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./browser.cjs');

async function main(){
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
   if(!packed&&!await page.evaluate(()=>window.ProModules?.docs)){
     await page.evaluate(()=>window.ProModules??={});
     await page.addStyleTag({path:path.join(__dirname,'../pro-docs.css')});
     await page.addScriptTag({path:path.join(__dirname,'../pro-docs.js')});
   }
   const answers=[
     [0,'2013','20'],['516517','001909','8'],[0,'500',0],['18.5',0,0],
     [['3','9','4'],0,0],[['4','11','B'],['A','15','5'],0],
     [0,['B','15','10','A'],0],[0,['3','4'],['4','1']],
     ['0009','1021',0],[0,'25',0],['1.6','0.1',0],['2','5',0],
     [['2','3'],'1',['3','2']],[['1','3'],'8',0],[['3','2'],['1','2'],0],
     [['S','M','R','K','F'],['J','X','10','11'],'27'],
     [['17','6','4','LS'],['14','27','13','12','5'],0],['6','290',0]
   ];
   const other=[
     ['0006','1022',0],[0,'20',0],['3.7','0.3',0],['1','0',0],
     [['3','2'],0,['2','3']],[['1','2'],'12',0],[['1','2'],['3','2'],0],
     [['R','K','F','J'],'10','16'],[['16','17','6'],['13','12','5'],'105'],['2','250',0]
   ];
   for(const width of [360,1280]){
    await page.setViewportSize({width,height:820});
    const n=await page.evaluate(({answers,other,width})=>{
     const {tasks,render}=ProModules.docs;
     const host=document.querySelector('#root');
     if(tasks.length!==answers.length||new Set(tasks.map(t=>t.id)).size!==tasks.length)throw Error('Каталог');
     const refs=new Set();
     for(const attempts of [0,1])for(const [i,task] of tasks.entries()){
       if(attempts&&i<8)continue;
       const key=attempts?other[i-8]:answers[i];
       const el=s=>host.querySelector(s);
       const check=(ok,msg)=>{if(!ok)throw Error(task.id+' · '+msg)};
       const fit=()=>{
        check(document.documentElement.scrollWidth<=innerWidth+1,'Прокрутка по горизонтали');
        for(const box of host.querySelectorAll('.pd-quiz,.pd-sheet,.pd-table'))check(box.scrollWidth<=box.clientWidth+1,'Вёрстка '+width);
       };
       const press=s=>{const b=el(s);check(b&&!b.disabled&&b.getClientRects().length,s);b.click()};
       const input=value=>{el('.pd-value').value=value;el('.pd-value').dispatchEvent(new Event('input'))};
       const port=p=>press('[data-pd-port="'+p+'"]');
       const tab=k=>press('[data-pd-tab="'+k+'"]');
       const useNode=p=>{
         const node=el('[data-pd-leaf]:not([hidden]) [data-pd-node="'+p+'"]');
         check(node?.classList.contains('pd-hot'),'Метка неактивна '+p);
         node.dispatchEvent(new MouseEvent('click',{bubbles:true}));
         check(node.classList.contains('pd-lit'),'Нет подсветки '+p);
       };
       let draft={id:task.id,answers:[[],[],[]],value:'<img>',solved:true},passes=0,hints=0,total=0;
       const start=()=>render(host,i,{attempts,draft:structuredClone(draft),save:v=>{
         check(JSON.stringify(v).length<8192,'Размер черновика');
         draft=structuredClone(v);total++;
       },hint:()=>hints++,finish:msg=>{check(msg.length>20,'Итог');passes++}});
       start();
       check(!el('img')&&el('[data-pd-round="0"]'),'Повреждённый черновик');
       draft=null;start();
       check(!!el('.pd-brief b')===!!attempts,'Неверный вариант');
       if(i===17)check(el('[data-pd-leaf="0"]').textContent.includes(attempts?'1260':'1520'),'Данные в схеме');
       check(el(i<4||i>=8&&i<=11?'.pd-table':'.pd-figure svg'),'Выписка или схема');
       check(getComputedStyle(el('.pd-layout')).display==='grid','Стили');
       check(el('.pd-sheet h2').textContent.includes(['Danfoss','Danfoss','MW24C','MW24C','MW24C','MW24C','MW24C','SV10-47C','924G','924G','924G','PC10-32','PC10-30','FR10-33','LS10-30','924G','924G','924G'][i]),'Марка');
       for(const a of host.querySelectorAll('.pd-sheet a')){
         check(['assets.danfoss.com','constructionloader.tpub.com','www.hydraforce.com'].includes(new URL(a.href).hostname)&&a.href.startsWith('https://'),'Ссылка');
         refs.add(a.href);
       }
       fit();
       if(i>=15){
        tab(1);start();
        check(el('[data-pd-tab="1"]').getAttribute('aria-pressed')==='true','Переход не восстановлен');
        check(el('[data-pd-leaf="0"]').hidden&&!el('[data-pd-leaf="1"]').hidden,'Переключение листов');
        fit();tab(0);fit();
       }
       if(width===360){
        press('.pd-hint');check(hints===1&&!el('.pd-clue').hidden,'Подсказка');
        start();check(!el('.pd-clue').hidden,'Восстановление подсказки');
       }
       for(const [k,answer] of key.entries()){
        const current=()=>check(el('form').dataset.pdRound===String(k)&&!passes,'Зачёт до конца');
        current();press('.pd-check');current();
        check(el('.pd-check')&&!el('.pd-actions').hidden,'Пустой ответ');
        if(width===360){
         if(typeof answer==='string')input(answer==='001909'?'1909':answer==='0009'?'9':'2 бар');
         else if(typeof answer==='number')press('[data-pd-option="2"]');
         else [...answer].reverse().forEach(port);
         press('.pd-check');current();
         check(el('.pd-answer').textContent&&!el('.pd-actions').hidden,'Ошибочный ответ');
         if(Array.isArray(answer))answer.forEach(()=>press('.pd-clear'));
        }
        if(typeof answer==='string')input(width===360?answer.replace('.',','):answer);
        else if(typeof answer==='number')press('[data-pd-option="0"]');
        else if(width===360&&i>=12){
         if(i===16)tab(k);
         answer.forEach(p=>{
          if(i===15&&p==='10'){
           tab(1);start();check(el('[data-pd-leaf="1"] .pd-lit[data-pd-node="X"]'),'Потеряна метка перехода');
          }
          useNode(p);
         });
         check(el('.pd-trace').textContent===answer.join(' → '),'Схема и маршрут не совпадают');
        }else answer.forEach(port);
        start();current();
        press('.pd-check');check(el('.pd-good')&&el('.pd-actions').hidden,'Ответ не принят');
        fit();start();current();
        check(el('.pd-good'),'Не восстановлено объяснение');
        const next=k===2?'.pd-finish':'.pd-next',b=el(next);
        press(next);b.click();
        check(passes===Number(k===2),'Повторная выдача');
       }
       check(total>6&&(width===1280?hints===0:hints>0),'Подсказки или сохранение');
     }
     return refs.size;
    },{answers,other,width});
    assert.equal(n,28);
   }
   assert.deepEqual(errors,[]);
   console.log('Мануалы и схемы · 18 заданий, 54 основных и 30 дополнительных раундов, 28 ссылок на источники, черновики, ошибки, выдача зачёта, 360 и 1280 px.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
