'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {open}=require('./browser.cjs');
// The same short, colloquial queries used to evaluate version 3.2.
const queries={
  "стартер не крутит": "no-crank",
  "крутит но не схватывает": "diesel-no-start",
  "давит масло из сапуна": "breather-oil",
  "пропала тяга после прогрева": "engine-weak",
  "не тянет на горячую": "engine-weak",
  "движок закипел": "engine-hot",
  "из бачка давит антифриз": "coolant-out",
  "на холодную едет на горячую нет": "powershift-loss",
  "на горячую пропадает задняя": "reverse-hot",
  "стрела не поднимается": "boom-dead",
  "потек шланг": "hose-leak",
  "погрузчик не едет": "loader-no-drive",
  "дёргается при трогании": "clutch-jerk",
  "сопливит сальник": "Сальник вала",
  "тормоза плохо держат": "brakes-weak",
  "пинается коробка": "gear-kick",
  "течет из под фильтра": "oil-filter-leak",
  "горловина": "Заливная горловина",
  "шкворень": "Шкворень",
  "пыльник": "Пыльник",
  "шплинт": "Шплинт",
  "стопорное кольцо": "Стопорное кольцо",
  "потащило в сторону": "truck-pull",
  "рвд порвало": "hose-burst",
  "нужна головка на 17": "Торцевая головка",
  "шлицы": "Шлицы"
};
async function main(){
 const {page:p,browser,errors}=await open('mechanic-lab.html',{viewport:{width:360,height:815}});
 try{
  p.setDefaultTimeout(7000);
  const show=s=>p.locator(s).first().waitFor();
  const click=s=>p.locator(s).first().click();
  const go=async(h,s)=>{await p.evaluate(v=>Lab.route(...v.split('/')),h);await show(s)};
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  await click('#burger');
  await click('.nav-link[data-key="shift"]');
  await click('.sh-theme');
  assert.ok(await p.evaluate(()=>document.documentElement.classList.contains('sh-night')));
  await click('#sh-search');
  const results=await p.evaluate(pairs=>{
    const input=document.querySelector('.search-box');
    return Object.entries(pairs).map(([q,id])=>{
     input.value=q;input.dispatchEvent(new Event('input'));
     const title=document.querySelector('.search-items button strong')?.textContent;
     return {q,title,expected:fieldGuide.find(g=>g.id===id)?.title||id};
    });
  },queries);
  for(const {q,title,expected} of results)assert.equal(title,expected,q);
  await click('#overlay [data-close]');
  await click('[data-go="shift"][data-detail="tools"]');
  assert.ok(await p.evaluate(()=>document.documentElement.classList.contains('sh-night')));
  await click('.sh-theme');
  await click('#sh-demo');
  assert.match(await p.innerText('#sh-gap output'),/0,12 мм.*0,02 мм/);
  await p.fill('[name=bore]','50.000');
  await p.fill('[name=pin]','50,01');
  await click('#sh-gap button[type=submit]');
  assert.match(await p.innerText('#sh-gap output'),/крупнее/);
  await p.fill('[name=bore]','-5');
  await click('#sh-gap button[type=submit]');
  assert.match(await p.innerText('#sh-gap output'),/положительные/);
  await fits();
  await go('shift','.sh-new');await click('.sh-new');
  await show('#jr-editor');
  const fill=(k,v)=>p.fill('#jr-editor [name='+k+']',v);
  await fill('machine','EX-14');
  await fill('symptom','Стрела медленно поднимается');
  await p.selectOption('[name=group]','Гидравлика');
  await p.selectOption('[name=status]','done');
  await fill('date','2025-01-02');
  const shot=path.resolve(__dirname,'../images/piston.jpg');
  await p.setInputFiles('#jr-files',[shot,shot]);
  await show('[data-phase="1"]');
  await p.selectOption('[data-phase="0"]','before');
  await p.selectOption('[data-phase="1"]','after');
  await click('#jr-work summary');
  await fill('parts','Фильтр CF-739');
  await fill('hours','4082');await fill('mileage','1470 км');await fill('minutes','45 мин');await fill('cost','27 €');
  await p.selectOption('[name=level]','hint');
  await click('#jr-why summary');
  await fill('checks','Посмотрел журнал');
  await fill('cause','Включён экономичный режим');
  await fill('result','Время в норме');
  await fits();
  await click('#jr-save');
  await show('.jr-detail');
  await fits();
  const info=await p.innerText('.jr-detail');
  for(const expected of ['С подсказкой','Фильтр CF-739','После ремонта','До ремонта','27 €','4082','1470 км','45 мин'])assert.ok(info.includes(expected),expected);
  await go('shift/history','#sh-filter');await p.fill('#sh-filter','cf-739');
  await click('#sh-units a');
  await show('a[href^="#journal/unit-"]');await fits();
  await click('a[href^="#journal/unit-"]');
  assert.equal(await p.inputValue('#jr-editor [name=machine]'),'EX-14');
  await go('coach','.sh-coaching');
  await click('.sh-coaching a[href^="#journal/recall-"]');
  await show('.jr-cue');
  assert.equal(await p.locator('[data-ref]').innerText(),'');
  await click('[data-reveal]');
  await click('[data-recall="1"]');
  await p.waitForFunction(()=>document.querySelector('.sh-rating [role=status]')?.textContent.includes('Следующий разбор'));
  await click('#overlay [data-close]');
  await go('shift','.sh-coaching');
  await fits();
  assert.match(await p.innerText('.sh-coaching'),/Ближайшее повторение/);
  assert.equal(await p.locator('a[href^="#journal/recall-"]').count(),0);
  const copy=await p.evaluate(async()=>{
    const db=JournalDB,c=(await db.list())[0];
    const original=await db.exportCopy();
    const data=await db.inspectCopy(original);
    await db.remove(c.id);
    await db.merge(data.entries);
    const b=await db.get(c.id);
    const check=async m=>{try{await db.merge([m]);return false}catch{return true}};
    return {work:b.work,phase:b.work.phase,stage:b.review.step,photos:b.photos.length,
      invalid:await check({...b,work:{...b.work,phase:['before']}})&&await check({...b,review:{step:-1,due:1}}),
      duplicate:(await db.merge(data.entries)).skipped};
  });
  assert.equal(copy.work.parts,'Фильтр CF-739');assert.equal(copy.photos,2);
  assert.deepEqual(copy.phase,['before','after']);assert.equal(copy.stage,1);
  assert.ok(copy.invalid);assert.equal(copy.duplicate,1);
  await click('[href="#journal/todo"]');
  await show('#jr-query');
  assert.equal(await p.inputValue('#jr-filter'),'todo');
  assert.equal(await p.locator('.jr-list .jr-row').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Проверены 26 исходных запросов, расчёт, история техники, фото до и после, повторение, перенос данных.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
