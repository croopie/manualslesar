'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {open}=require('./browser.cjs');

async function main(){
 const {page:p,browser,errors}=await open('mechanic-lab.html',{acceptDownloads:true,viewport:{width:360,height:820}});
 try {
  p.setDefaultTimeout(7500);
  const click=s=>p.locator(s).first().click();
  const visible=s=>p.locator(s).first().waitFor();
  const go=async(hash,s)=>{
   await p.evaluate(h=>Lab.route(...h.split('/')),hash);
   await visible(s);
  };
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
  const download=async s=>{
   const [file]=await Promise.all([p.waitForEvent('download'),click(s)]);
   return {name:file.suggestedFilename(),buffer:fs.readFileSync(await file.path()),mimeType:'application/octet-stream'};
  };
  const photo=async()=>{
   await visible('.jr-enlarge img');
   assert.ok(await p.locator('.jr-enlarge img').first().evaluate(async i=>{await i.decode();return i.naturalWidth>0}));
  };
  const machine='<b>EX-278</b>';
  const title='Стрела медленно поднимается';
  await go('guide','#fg-query');
  assert.equal(await p.locator('.fg-link').count(),152);
  assert.ok(await p.evaluate(()=>new Set(fieldGuide.map(g=>g.id)).size===152&&
   fieldGuide.every(g=>lessons.some(l=>l.id===g.lesson)&&g.branches.length===2&&g.stop&&g.ask&&g.verify&&g.en&&g.branches.every(b=>b.fact&&b.why&&b.next))));
  for(const [text,id] of Object.entries({
    'хрипит насос':'pump-noise','ведет в сторону':'travel-pull','гудит ступица':'hub-hot',
    'кпп хрустит':'gear-grind','коробка шумит':'gear-whine','нет тяги':'engine-weak','rough idle':'diesel-rough','boom drift':'boom-drift'
  })){
   await p.fill('#fg-query',text);
   assert.equal(await p.locator('.fg-link').first().getAttribute('href'),'#guide/'+id,text);
  }
  await p.fill('#fg-query','');
  const pdf=await download('a[href="field-guide.pdf"]');
  assert.ok(pdf.buffer.equals(fs.readFileSync(path.resolve(__dirname,'../field-guide.pdf'))));
  await p.fill('#fg-query','стрела тупит');
  await click('.fg-link[href="#guide/boom-slow"]');
  await click('.fg-case summary');
  await visible('.fg-case [data-remember]');
  await fits();
  await click('a[href="#journal/from-boom-slow"]');
  await visible('#jr-editor');
  assert.equal(await p.inputValue('[name=symptom]'),title);
  assert.equal(await p.inputValue('[name=group]'),'Гидравлика');
  await p.fill('[name=machine]',machine);
  await p.setInputFiles('#jr-files',path.resolve(__dirname,'../images/piston.jpg'));
  await photo();
  await p.waitForFunction(()=>document.querySelector('#jr-save-note').textContent==='Черновик на устройстве');
  await fits();
  await click('.jr-save a[href="#journal"]');
  await click('.jr-draft a[href="#journal/draft"]');
  await photo();
  assert.equal(await p.inputValue('[name=machine]'),machine);
  await click('#jr-save');
  await visible('.jr-detail');
  assert.equal(await p.innerText('.jr-detail h2'),machine);
  assert.equal(await p.locator('.jr-detail h2 b').count(),0);
  assert.ok(!await p.evaluate(()=>JSON.stringify(backupTools.backup()).includes('EX-278')));
  await click('a[href^="#journal/why-"]');
  await p.fill('[name=checks]','Сравнили время цикла по карте.');
  await p.fill('[name=cause]','Включён экономичный режим.');
  await p.fill('[name=tip]','Сначала уточнить режим.');
  await p.fill('[name=action]','Мастер выбрал рабочий режим.');
  await p.fill('[name=result]','Время по карте.');
  await p.selectOption('[name=status]','done');
  await click('#jr-save');
  await visible('#jr-practice');
  await photo();
  await fits();
  assert.match((await download('#jr-txt')).buffer.toString('utf8'),/уточнить режим/);
  await click('#jr-practice');
  await click('[data-reveal]');
  assert.match(await p.innerText('[data-ref]'),/экономичный/);
  await click('[data-ref] [data-remember]');
  await visible('.memo-form');
  assert.ok((await p.inputValue('.memo-form [name=answer]')).includes('Время по карте'));
  await click('.memo-form .primary');
  await p.locator('.memo-form').waitFor({state:'hidden'});
  await go('journal','#jr-query');
  await click('[data-jfilter="done"]');
  assert.equal(await p.locator('.jr-list .jr-row').count(),1);
  await p.fill('#jr-query','уточнить режим');
  await visible('.jr-list .jr-row');
  await fits();
  await click('a[href="#journal/backup"]');
  const copy=await download('#jr-export');
  assert.ok(copy.name.endsWith('.mljournal'));
  await go('guide/boom-slow','#fg-related a');
  await click('#fg-related a');
  await click('#jr-delete');
  await click('[data-yes]');
  await visible('#jr-query');
  assert.equal(await p.locator('.jr-list .jr-row').count(),0);
  await click('a[href="#journal/backup"]');
  for(const added of [1,0]){
   await p.setInputFiles('#jr-import',copy);
   await click('#jr-merge');
   await p.waitForFunction(n=>document.querySelector('#jr-transfer-status').textContent.includes('Добавлено — '+n),added);
  }
  await p.reload();
  await visible('#jr-export');
  await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{ctrlKey:true,key:'л',code:'KeyK'})));
  await p.fill('.search-box','EX-278');
  await click('[data-scope=journal]');
  await click('.search-items button');
  await visible('.jr-detail');
  assert.equal(await p.innerText('.jr-detail h2'),machine);
  assert.match(await p.innerText('.jr-detail'),/уточнить режим/);
  await photo();
  // Two tabs starting different repairs must not erase each other's work.
  await go('journal/new','#jr-editor');
  const second=await p.context().newPage();
  second.on('pageerror',e=>errors.push(e.message));
  second.setDefaultTimeout(7500);
  const source=new URL(p.url());source.hash='';
  await second.route('**/*',r=>r.request().url()===source.href
    ?r.fulfill({path:path.resolve(__dirname,'../mechanic-lab.html'),contentType:'text/html; charset=utf-8'})
    :r.abort());
  await second.goto(p.url());
  await second.locator('#jr-editor').waitFor();
  await p.fill('[name=machine]','Тягач');
  await p.fill('[name=symptom]','Первый случай');
  await p.waitForFunction(()=>document.querySelector('#jr-save-note').textContent==='Черновик на устройстве');
  await second.fill('[name=machine]','Трактор');
  await second.fill('[name=symptom]','Другой случай');
  await second.waitForFunction(()=>document.querySelector('#jr-save-note').textContent.includes('другой вкладке'));
  await second.click('#jr-save');
  await second.locator('.jr-detail').waitFor();
  assert.equal(await second.evaluate(async()=>(await JournalDB.getDraft()).machine),'Тягач');
  await second.close();
  // Pause a save in progress, leave the editor and check the eventual list.
  await p.evaluate(()=>{
   const save=JournalDB.save;
   JournalDB.save=async(...args)=>{
    await new Promise(resolve=>{window.finishWrite=resolve});
    return save(...args);
   };
  });
  await click('#jr-save');
  await p.waitForFunction(()=>window.finishWrite&&document.querySelector('#jr-editor').inert);
  await p.evaluate(()=>Lab.route('journal'));
  await p.waitForFunction(()=>!document.querySelector('#jr-editor'));
  await p.evaluate(()=>window.finishWrite());
  await visible('#jr-query');
  assert.equal(await p.locator('.jr-list .jr-row').count(),3);
  assert.equal(await p.locator('.jr-draft').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Без сети на ширине 360 px проверены 152 подсказки, PDF, журнал с фото, черновик, разбор, карточка, копии и повторный поиск.');
 } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
