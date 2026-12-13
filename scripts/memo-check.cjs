'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
async function main(){
 const {page:p,browser,errors}=await open('mechanic-lab.html');
 p.setDefaultTimeout(6000);
 const click=sel=>p.locator(sel).first().click();
 const read=()=>p.evaluate(()=>Object.values(Lab.get('memo',{}))[0]);
 const go=async (route,ready)=>{
  await p.evaluate(hash=>Lab.route(...hash.split('/')),route);
  await p.locator(ready).first().waitFor();
 };
 try{
  await click('.search-open');
  for(const [word,want] of Object.entries({'РВД':'Рукав высокого давления','ТНВД':'Топливный насос высокого давления','КПП':'Коробка передач','не заводится':'Долгий запуск','течёт масло':'Сальник','медленно поднимает':'Подъём слишком медленный','солярка':'Дизельное топливо','тавотница':'Пресс-маслёнка','фишка':'Электрический разъём','штуцер':'Штуцер','ОЖ':'Охлаждающая жидкость'})){
   await p.fill('.search-box',word);
   assert.ok((await p.innerText('.search-items')).includes(want),word);
  }
  await click('[data-close]');
  await go('course/l01','.yard-plan');
  await click('[data-path="a"]');
  await p.locator('.task-box .retry').waitFor();
  await click('[data-path="b"]');
  await p.locator('.task-box .good').waitFor();
  await go('course','#select-g');
  await click('[data-track="2"]');
  await click('.course-row[data-detail="spec13"]');
  await click('.worked summary');
  await click('.task-box .text-link');
  const text='Сначала представляю путь момента. <b>КПП</b>';
  await p.fill('.memo-form [name=example]',text);
  await click('.memo-form .primary');
  assert.equal((await read()).source,'#course/spec13');
  await go('memo','.memo-list');
  const t=(await read()).due;
  await click('[data-review]');
  assert.equal(await p.locator('.memo-comparison').count(),0);
  await click('[data-forgot]');
  assert.equal(await p.locator('.memo-comparison').getByText(text).count(),1);
  await click('[data-grade="0"]');
  assert.equal((await read()).due,t);
  for(const [grade,level,wait] of [[2,1,86400000],[2,2,3*86400000],[1,1,86400000],[0,0,600000]]){
   await p.evaluate(()=>{
    const db=Lab.get('memo',{}); Object.values(db)[0].due=Date.now()-200;
    Lab.set('memo',db);Lab.route('memo','review');
   });
   await p.locator('.memo-recall form').waitFor();
   await p.fill('.memo-recall textarea','Ответ на память');
   await click('[name=certainty][value=high]');
   await click('.memo-recall .primary');
   await click('[data-grade="'+grade+'"]');
   const data=await read();
   assert.equal(data.level,level);
   assert.ok(Math.abs(data.due-Date.now()-wait)<5000);
  }
  assert.equal((await read()).overconfident,2);
  await click('[data-home]');
  await click('[data-act="archive"]');
  assert.equal(await p.locator('.memo-list article').count(),0);
  await p.selectOption('.filter-row select','archive');
  await click('[data-act="restore"]');
  await go('atlas/study-3','.photo-body');
  for(let i=0;i<10;i++){
   await p.selectOption('.photo-skill select',String(i));
   await p.locator('.photo-zoom img').evaluate(img=>img.decode());
   await click('.photo-body details summary');
   await p.locator('.photo-body [data-keep]').waitFor();
  }
  await click('[data-keep]');
  await click('.memo-form .primary');
  await p.reload();
  await go('library/career','.skill-item summary');
  assert.equal(await p.locator('[data-hr]').count(),12);
  const result=await p.evaluate(()=>{
    const b=backupTools.backup(),db=backupTools.parseBackup(JSON.stringify(b));
    backupTools.restore({});
    backupTools.restore(db.data);
    const count=Memo.active().length;
    Object.values(b.data.memo)[0].source='javascript:alert(1)';
    let invalid=false;try{backupTools.parseBackup(JSON.stringify(b))}catch{invalid=true}
    const old=backupTools.parseBackup(JSON.stringify({created:new Date().toISOString(),format:'mechanic-lab',version:3,data:{lessons:{l01:{seen:true}},english:{requests:{q0:true},reports:{r0:true}},math:{passed:['multiply'],solved:['multiply:7'],current:{},tests:{multiply:7}}}}));
    return [count,invalid,old.data.math.passed[0]];
  });
  assert.deepEqual(result,[2,true,'multiply']);
  assert.deepEqual(errors,[]);
  console.log('Проверены поиск, план стоянки, фото, карточки, интервалы, самооценка, архив и перенос старого прогресса.');
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
