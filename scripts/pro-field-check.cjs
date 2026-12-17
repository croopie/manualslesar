'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');

(async()=>{
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:820}});
 try{
  page.setDefaultTimeout(5000);
  const cases=await page.evaluate(async()=>{
   const {tasks}=ProModules.field;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const $=q=>document.querySelector(q);
   const go=n=>new Promise(resolve=>{
    const detail='pro-field-'+n;
    if(location.hash==='#career/'+detail){Lab.route('career',detail);resolve();return}
    addEventListener('hashchange',resolve,{once:true});
    Lab.route('career',detail);
   });
   const edit=(name,value)=>{
    const el=$('.pf-form').elements[name];
    el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
   };
   const blocked=msg=>check($('.pf-form button[type=submit]').disabled,msg);
   check(tasks.length===18&&new Set(tasks.map(t=>t.id)).size===tasks.length,'Количество карт');
   check(new Set(tasks.map(t=>t.skill)).size===11,'Привязка к дневнику');
   Lab.set('practice',Object.fromEntries(tasks.map(t=>[t.skill,{stage:2,note:'Прежняя заметка'}])));
   for(const [i,t] of tasks.entries()){
    await go(i);
    const key='field/'+t.id;
    const state=()=>Lab.get('pro',{})[key];
    const note=()=>Lab.get('practice')[t.skill].note;
    const previous=note();
    const click=name=>$('.pf-form').elements[name].click();
    const add=()=>$('[data-pf-add]').click();
    check(document.body.scrollWidth<=innerWidth+1,'Ширина на телефоне '+key);
    check($('.pf-form')&&t.stop&&t.steps.length===3&&t.criteria.length===3&&practicalSkills[t.skill]?.[0],key);
    blocked('Пустая карта '+key);
    $('[data-pf-hint]').click();
    check(state().help&&!$('#pf-tip').hidden,'Подсказка '+key);
    edit('role',1);
    const value='Учебное наблюдение '+i+' </textarea><img src=x onerror=oops>';
    edit('fact',value);
    const date=$('[name=date]').value;
    edit('date','2500-08-15');
    add();
    check(note()===previous,'Дата занятия в будущем');
    edit('date',date);
    add();
    const first=note();
    check(first.startsWith('Прежняя заметка')&&first.includes(value),'Запись наблюдения '+key);
    add();
    check(first===note(),'Повтор записи '+key);
    edit('conclusion','Данных для решения недостаточно.');
    edit('feedback','Сверить единицы с мастером.');
    edit('next','Повторю на другом примере.');
    for(let n=0;n<3;n++)click('c'+n);
    edit('verdict',2);click('confirmed');
    blocked('Одного наблюдения недостаточно');
    edit('role',i%2?3:2);
    check(!$('[name=confirmed]').checked,'Подтверждение после изменения роли');
    edit('verdict',1);click('confirmed');
    blocked('Отправлено на повтор');
    edit('verdict',2);
    blocked('Нет подтверждения');
    click('confirmed');
    await go(i);
    check($('[name=fact]').value===value&&!$('.pf-form img'),'Восстановление черновика '+key);
    click('c1');
    click('confirmed');
    blocked('Критерий пропущен');
    click('c1');
    click('confirmed');
    edit('feedback',' ');
    click('confirmed');
    blocked('Отзыв отсутствует');
    edit('feedback','Проверили с наставником единицы измерения.');
    click('confirmed');
    check(!$('.pf-form button[type=submit]').disabled,'Заполненная карта '+key);
    add();
    check(note().startsWith(first)&&Lab.get('practice')[t.skill].stage===2,'Сохранность предыдущей записи '+key);
    $('.pf-form button[type=submit]').click();
    const r=state();
    check(r.at&&r.draft?.confirmed&&r.draft?.fact===value&&new Blob([JSON.stringify(r.draft)]).size<8192,'Результат '+key);
    check(!r.solo&&!r.due&&!r.level,'Участие с наставником перепутано с игровым зачётом');
   }
   check(Pro.status().counts.field===tasks.length&&!Pro.status().won,'Учёт листов практики');
   const data=backupTools.parseBackup(JSON.stringify(backupTools.backup())).data;
   check(Pro.valid(data.pro),'Проверка копии');
   const id=tasks[0].id;
   check(Object.keys(data.fieldLog).length===tasks.length,'Не все карты в истории');
   const skill=tasks[0].skill;
   const load=d=>backupTools.parseBackup(JSON.stringify({...backupTools.backup(),data:d}));
   for(const patch of [r=>r.checks=[false,true,true],r=>r.date='2021-02-31',r=>r.confirmed=false,r=>r.role=1]){
     const bad=structuredClone(data);patch(bad.fieldLog[id][0]);
     let rejected=false;try{load(bad)}catch{rejected=true}
     check(rejected,'Принят повреждённый архив');
   }
   const legacy=structuredClone(data);delete legacy.fieldLog;backupTools.restore(load(legacy).data);
   await go(0);
   const history=()=>Lab.get('fieldLog',{})[id];
   check(history()?.length===1&&history()[0].verdict===2,'Старый лист не сохранён');
   $('[data-pf-again]').click();
   check(!$('[name=fact]').value&&history().length===1,'Нет нового листа или дубли');
   edit('role',2);edit('fact','Сверил с другим замером <img src=x>');edit('feedback','Сверить прибор');edit('verdict',1);
   $('[data-pf-again]').click();
   check(history().length===2&&history()[0].verdict===1&&!$('.pf-past img'),'Потеря истории');
   check(Pro.status().counts.field===tasks.length,'Утрата зачёта');
   const archived=load(backupTools.backup().data).data;
   backupTools.restore(archived);await go(0);
   check($('.pf-history').querySelectorAll('.pf-past').length===2,'Нет импортированной истории');
   await go(1);
   data.practice[skill].note='я'.repeat(3499);
   backupTools.restore(data);
   await go(0);
   $('[data-pf-add]').click();
   check(Lab.get('practice')[skill].note.length===3499&&$('[data-pf-message]').textContent.includes('места'),'Лимит заметки');
   return tasks.map(t=>t.id);
  });
  const download=async(blank)=>{
   await page.locator('[data-pf-blank]').setChecked(blank);
   const [file]=await Promise.all([page.waitForEvent('download'),page.locator('[data-pf-txt]').click()]);
   assert.equal(file.suggestedFilename(),'mentor-'+cases[0]+'.txt');
   const text=fs.readFileSync(await file.path(),'utf8');
   assert.equal(text.includes('Учебное наблюдение'),!blank);
   assert.equal(text.includes('Проверили с наставником'),!blank);
   assert(!text.includes('Прежняя заметка')&&text.includes('Личная запись ученика'));
  };
  await download(false);
  await download(true);
  await page.locator('[data-pf-open]').click();
  await page.waitForSelector('details[open] [data-stage="1"]');
  await page.setViewportSize({width:1280,height:860});
  await page.evaluate(()=>{window.print=()=>{}});
  await page.emulateMedia({media:'print'});
  let tallest=0;
  for(let i=0;i<cases.length;i++){
   const height=await page.evaluate(async i=>{
    await new Promise(resolve=>{
     addEventListener('hashchange',resolve,{once:true});
     Lab.route('career','pro-field-'+i);
    });
    const $=q=>document.querySelector(q);
    const print=()=>{
     $('[data-pf-print]').click();
     const article=$('#pf-sheet');
     if(!article?.offsetHeight||article.querySelector('img')||getComputedStyle($('.shell')).display!=='none')throw Error('Печать '+i);
     return article;
    };
    const sheet=print();
    if(!sheet.textContent.includes('Учебное наблюдение'))throw Error('Ошибка вывода данных');
    window.dispatchEvent(new Event('afterprint'));
    if($('#pf-sheet'))throw Error('Очистка после печати');
    $('[data-pf-blank]').checked=true;
    if(print().textContent.includes('Учебное наблюдение'))throw Error('Чистый бланк');
    $('[data-pf-blank]').checked=false;
    for(const el of document.querySelectorAll('.pf-form textarea'))el.value='Ш'.repeat(el.maxLength);
    return print().offsetHeight;
   },i);
   tallest=Math.max(tallest,height);
   assert(height<1122,'A4 '+cases[i]+' '+height);
   const pdf=await page.pdf({format:'A4',preferCSSPageSize:true});
   assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,'Страниц в PDF '+cases[i]);
  }
  assert.deepEqual(errors,[]);
  console.log((packed?'packed':'index')+' · '+cases.length+' карт, дневник, сохранение, TXT, чистый бланк и A4 до '+tallest+' px');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
