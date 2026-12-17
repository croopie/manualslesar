'use strict';
// Tests do not read the user's journal. Each run creates a separate Chromium context.
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
const path=require('node:path');
const fieldQueries=[
 ['задняя пропадает после прогрева','reverse-hot'],
 ['на холодную едет потом встаёт','powershift-loss'],
 ['экскаватор после прогрева всё делает медленно','hydraulic-fades'],
 ['опускается стрела сама по себе','boom-drift'],
 ['ковш не держится на быстросъёме','quick-coupler-lock'],
 ['цилиндр дергается при подъеме','cylinder-jerk'],
 ['гидравлика стала как молоко','oil-cloudy'],
 ['после замены манжеты снова сопливит шток','rod-leak'],
 ['опора уходит вниз под нагрузкой','outrigger-drift'],
 ['самосвал не сбрасывает кузов','dump-dead'],
 ['горит масленка на холостых','oil-pressure'],
 ['на горячую моргает давление масла','oil-pressure'],
 ['мотор дымит белым на холодную','white-smoke'],
 ['на тягаче не растёт давление воздуха','airbrake'],
 ['фура не снимается с ручника','parking-brake-stuck'],
 ['греется правое переднее колесо','hub-hot'],
 ['колесо болтается','wheel-play'],
 ['не идёт смазка в палец ковша','grease-blocked'],
 ['после замены сцепления не включаются передачи','amt-neutral'],
 ['стружка на магните кпп','gear-metal']
];
async function fieldChecks(p){
 const output=await p.evaluate(pairs=>{
   const input=document.querySelector('.ws-lookup input');
   const first=()=>document.querySelector('.search-items button strong')?.textContent;
   const scope=name=>document.querySelector('[data-scope="'+name+'"]').click();
   return pairs.map(([q,id])=>{
     input.value=q;input.dispatchEvent(new Event('input'));
     const globalHit=first();
     const expected=fieldGuide.find(g=>g.id===id)?.title||diagnosticCases.find(c=>c.id===id)?.title;
     scope('symptoms');
     const symptomHit=first(),guide=findTerms.symptoms(fieldGuide,q)[0]?.id;
     scope('all');
     return {q,id,expected,globalHit,symptomHit,guide};
   });
 },fieldQueries);
 for(const {q,id,expected,globalHit,symptomHit,guide} of output){
   assert.ok(expected,'Нет материала '+id);
   assert.equal(globalHit,expected,q+' · общий поиск');
   assert.equal(symptomHit,expected,q+' · фильтр симптомов');
   // Only the workshop has a pneumatic pressure case. An unrelated guide
   // would hide the field view's link to the general search.
   assert.equal(guide,id==='airbrake'?undefined:id,q+' · По симптомам');
 }
 const fill=q=>p.fill('.ws-lookup input',q);
 const title=()=>p.locator('.search-items button strong').first().innerText();
 await fill('На тягаче не растет давление воздуха');
 assert.match(await p.innerText('.ws-warning'),/движение запрещено/);
 assert.doesNotMatch(await p.innerText('.search-items'),/наддув|турбин/i);
 await fill('Падает давление воздуха');
 for(const [name,re] of [['Пневмотормоза',/Предупреждение о давлении/],['Наддув двигателя',/Не хватает тяги/],['Шины',/давление в шине/]]){
   await p.locator('[data-refine]').filter({hasText:name}).click();
   assert.match(await title(),re,name);
   if(name==='Наддув двигателя')assert.ok(await p.locator('.ws-warning').isHidden());
   await p.locator('[data-original]').click();
 }
 await fill('Самосвал не сбрасывает кузов');
 await p.locator('[data-refine]').filter({hasText:'Завис вверху'}).click();
 assert.match(await title(),/не опускается/i);
 await fill('После замены сцепления не включаются передачи');
 await p.locator('[data-refine]').filter({hasText:'На механике хруст'}).click();
 assert.match(await title(),/с хрустом/i);
 await fill('колесо болтается');
 await p.locator('[data-refine]').filter({hasText:'Ослабли гайки'}).click();
 assert.match(await title(),/крепление колеса/i);
}
async function photoChecks(p){
 // A lightweight build may omit the gallery. Also verify that the catalogue
 // can be attached after the first dialog has already cached its lessons.
 await p.evaluate(()=>{
   const saved=window.damageAtlas,route=Lab.route;
   if(!saved?.length)throw Error('Не загружены фотографии для дефектовки');
   try{
     window.damageAtlas=undefined;
     if(openWorkshopSearch('Тормозной диск').querySelector('[data-section=damage]'))throw Error('Сохранилась предыдущая галерея');
     window.damageAtlas=saved;
     let to;
     Lab.route=(...args)=>{to=args};
     for(const item of saved)for(const q of [item.defect,item.term]){
       to=null;
       const panel=openWorkshopSearch(q);
       panel.querySelector('[data-scope=terms]').click();
       const row=[...panel.querySelectorAll('[data-section=damage]')].find(btn=>btn.textContent.includes(item.defect));
       if(!row||!row.textContent.includes(item.en)||!row.textContent.includes(item.term))throw Error('Пропущено фото '+q);
       row.click();
       if(to?.[0]!=='damage'||to?.[1]!==item.id)throw Error('Неверный переход к фотографии '+q);
     }
     const item=saved[0],pane=openWorkshopSearch(item.ru+' '+item.defect);
     if(!pane.querySelector('[data-section=damage]'))throw Error('Нет фото в общем поиске');
   }finally{
     window.damageAtlas=saved;Lab.route=route;openWorkshopSearch();
   }
 });
}
async function main(){
 const isolated=process.argv.includes('--isolated');
 const {page:p,browser,errors}=await open(process.argv.includes('--packed')?'mechanic-lab.html':'index.html');
 try {
   p.setDefaultTimeout(5000);
   if(isolated){
     await p.addStyleTag({path:path.join(__dirname,'../search.css')});
     await p.addScriptTag({path:path.join(__dirname,'../search-ui.js')});
     await p.evaluate(()=>openWorkshopSearch());
   }else await p.locator('.search-open').click();
   await p.locator('.ws-lookup .search-box').waitFor();
   const fill=q=>p.fill('.search-box',q);
   const hit=p.locator('.search-items button').first();
   await fieldChecks(p);
   await photoChecks(p);
   // Exercise the real catalogue before replacing any data with test doubles.
   for(const [q,title] of [
     ['стартер не крутит',/стартер|прокрутк/i],
     ['крутит но не схватывает',/дизель.*не запускается/i],
     ['пропала тяга после прогрева',/дизель.*тягу/i],
     ['не тянет на горячую',/дизель.*тягу/i],
     ['горловина',/Заливная горловина/],
     ['нужна головка на 17',/Торцевая головка/],
     ['17mm socket',/Торцевая головка/],
     ['головка блока',/Головка блока цилиндров/],
     ['сопливит сальник',/Сальник вала/],
     ['потащило в сторону',/уводит|сторону|тянет|сносит/i]
   ]){
     await fill(q);
     assert.match(await hit.locator('strong').innerText(),title,q);
     if(q==='стартер не крутит')assert.doesNotMatch(await p.innerText('.search-items'),/асфальтоукладчик|смены навески/i);
   }
   await fill('не тянет на горячую');
   await p.setViewportSize({width:360,height:740});
   for(const [name,group] of [['Двигатель','Двигатель'],['Ковш','Гидравлика'],['Передачи','КПП']]){
     await p.locator('[data-refine]').filter({hasText:name}).click();
     assert.ok((await hit.innerText()).includes(group),'Уточнение «'+name+'»');
     assert.match(await p.inputValue('.search-box'),/прогрева/);
     await p.locator('[data-original]').click();
     assert.equal(await p.inputValue('.search-box'),'не тянет на горячую');
   }
   assert.ok(await p.evaluate(()=>{const d=document.querySelector('#overlay');return d.scrollWidth<=d.clientWidth+1;}),'Уточнения не помещаются на телефоне');
   await p.setViewportSize({width:1440,height:960});
   for(const [q,title] of Object.entries({
      'РВД':'Рукав высокого давления','ТНВД':'Топливный насос высокого давления','КПП':'Коробка передач',
      'не заводится':'Долгий запуск','течёт масло':'Сальник','медленно поднимает':'Подъём слишком медленный',
      'солярка':'Дизельное топливо','тавотница':'Пресс-маслёнка','фишка':'Электрический разъём',
      'штуцер':'Штуцер','ОЖ':'Охлаждающая жидкость','масляного фильтра':'Масляный фильтр','подшипинк':'Подшипник качения'
   })){
     await fill(q);
     assert.ok((await p.innerText('.search-items')).includes(title),q);
   }
   await p.locator('[data-scope="terms"]').click();
   await fill('тнвд');
   assert.match(await hit.innerText(),/Топливный насос высокого давления/);
   await p.locator('[data-scope="words"]').click();
   await fill('oil leak');
   assert.equal(await hit.locator('strong').innerText(),'oil leak');
   await p.locator('.search-box').press('ArrowDown');
   await p.keyboard.press('Enter');
   await p.locator('#remember-word').click();
   assert.match(await p.inputValue('.memo-form [name="answer"]'),/oil leak/);
   await p.locator('[data-close]').click();
   const data=await p.evaluate(async()=>{
      const check=(x,msg)=>{if(!x)throw Error(msg)};
      const cases=[
        ['boom','Стрела не поднимается','поднять стрелу не удаётся','Boom will not lift'],
        ['slip','Передачи буксуют','пробуксовка трансмиссии|буксует кпп','Transmission slips'],
        ['power','Нет тяги под нагрузкой','плохо тянет|двигатель теряет мощность','Loss of power'],
        ['starter','Стартер не крутит','стартер не проворачивает двигатель|щелкает реле','No crank'],
        ['start','Стартер крутит, мотор не запускается','не заводится','Cranks but will not start'],
        ['oil','Масло под машиной','утечка масла|подтекает масло','Oil leak']
      ].map(([id,title,aliases,en])=>({id,title,aliases,en,group:'Осмотр',branches:[]}));
      const queries={
        'на горячую плохо тянет':'power','стрела не поднимается':'boom','буксует коробка':'slip',
        'не крутит стартер':'starter','течет масло':'oil','не заводится':'start','no crank':'starter',
        'не заводится на холодную':'start','gearbox slips':'slip','oil leak':'oil','no power':'power'
      };
      for(const [q,id] of Object.entries(queries)){
        const matches=findTerms.symptoms(cases,q);
        check(matches[0]===cases.find(x=>x.id===id),'Порядок подсказок для «'+q+'»');
      }
      const records=Array.from({length:60},(_,i)=>({
        id:'journal'+i,machine:'EX-'+(20+i),symptom:i?'Течь масла у фильтра':'Щёлкает стартер',
        conditions:i?'После смены':'На холодную',date:'2026-12-13',photos:[],
        tip:i?'Осмотр':'Проверить контакт',checks:i?'P0087':'P0088'
      }));
      records[1].machine='<em>Машина</em> EX-21';
      records[2].work={parts:'Фильтр RQ-2849, 1 шт.'};
      records[3].work={parts:'Фильтр RQ-28490, 1 шт.'};
      check(findTerms.records(records,'').every((item,i)=>item===records[i]),'Потеря записей или порядка');
      check(findTerms.symptoms(cases,'').length===cases.length,'Пустой поиск подсказок');
      check(findTerms.records(records,'течёт масло').length===59,'Обрезан журнал');
      check(findTerms.records(records,'Проверить контакт')[0]===records[0],'Пропущена личная подсказка');
      check(findTerms.records(records,'P0088').length===1,'Перепутаны коды');
      check(findTerms.records(records,'EX-2').length===0,'Усечённый номер машины');
      check(findTerms.records(records,'RQ-2849').length===1&&findTerms.records(records,'RQ-2849')[0]===records[2],'Поиск по артикулу запчасти');
      check(findTerms.records(records,'EX-21')[0]===records[1],'Машина не найдена');
      check(findTerms.match(handbook.find(p=>p.en==='Gearbox'),'кпп')>0,'Справочник не нашёл символы');
      window.fieldGuide=cases;
      window.JournalDB={list:async()=>records};
      window.searchNavigation=[];
      Lab.route=(section,id)=>window.searchNavigation.push([section,id]);
      openWorkshopSearch('не крутит стартер');
      return queries;
   });
   await p.locator('[data-scope="symptoms"]').click();
   for(const [q,id] of Object.entries(data)){
     await fill(q);
     await hit.click();
     assert.deepEqual(await p.evaluate(()=>searchNavigation.at(-1)),['guide',id],q);
   }
   await p.locator('[data-scope="journal"]').click();
   await fill('RQ-2849');
   assert.equal(await p.locator('.search-items button').count(),1);
   assert.match(await hit.innerText(),/EX-22/);
   await fill('EX-21');
   assert.equal(await hit.locator('em').count(),0,'Текст записи попал в HTML');
   assert.match(await hit.innerText(),/<em>Машина<\/em>/);
   await hit.click();
   assert.deepEqual(await p.evaluate(()=>searchNavigation.at(-1)),['journal','journal1']);
   await fill('течёт масло');
   await p.locator('.ws-more').click();
   assert.ok(await p.locator('.search-items button').count()>35);
   await p.setViewportSize({width:360,height:740});
   assert.ok(await p.evaluate(()=>{const d=document.querySelector('#overlay');return d.scrollWidth<=d.clientWidth+1;}),'Переполнение на телефоне');
   await p.evaluate(()=>{
     window.JournalDB={list:()=>new Promise(resolve=>window.finishOldSearch=resolve)};
     openWorkshopSearch('РВД');
     window.JournalDB={list:async()=>{throw Error('Нет хранилища')}};
     openWorkshopSearch('КПП');
     finishOldSearch([{symptom:'Не показывать вместо нового запроса'}]);
   });
   assert.equal(await p.inputValue('.search-box'),'КПП');
   await p.locator('[data-scope="journal"]').click();
   assert.match(await p.innerText('.ws-status'),/не удалось/);
   await p.locator('[data-scope="terms"]').click();
   assert.match(await hit.innerText(),/Коробка передач/);
   assert.deepEqual(errors,[]);
   console.log('Проверены 20 полевых запросов, развилки, предупреждения, термины, опечатки, навигация, карточки, журнал и отказ хранилища.');
 } finally {await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
