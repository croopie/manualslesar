'use strict';
// Compare two local HTML builds entirely inside temporary Chromium profiles.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const previous=process.argv[2];
if(!previous)throw Error('Укажите путь к автономному файлу версии 3.8.');
const url='http://127.0.0.1:3000/mechanic-lab.html';
const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ml-offline-'));
let ctx;
(async()=>{
const errors=[];
async function launch(file="mechanic-lab.html"){
  ctx=await chromium.launchPersistentContext(profile,{offline:true,headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
  const page=ctx.pages()[0];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    if(r.request().url()!==url){errors.push(r.request().url().slice(0,90));return r.abort()}
    return r.fulfill({body:fs.readFileSync(file),contentType:'text/html; charset=utf-8'});
  });
  page.setDefaultTimeout(30000);
  await page.goto(url);
  return page;
}
let p=await launch(previous);
assert.match(await p.textContent('.version'),/3\.8/);
const journal=await p.evaluate(async()=>{
  const canvas=document.createElement('canvas');
  canvas.getContext('2d').fillRect(0,0,50,50);
  const image=await new Promise(res=>canvas.toBlob(res,'image/jpeg'));
  await JournalDB.save({id:'j1',date:'2026-12-13',created:1,updated:2,machine:'Тягач',symptom:'Шум',conditions:'на горячую',
    group:'Своя группа',checks:'',cause:'',action:'',result:'',tip:'',lesson:'Тест',status:'open',photos:[image]});
  const bytes=Array.from(new Uint8Array(await (await JournalDB.exportCopy()).arrayBuffer()));
  return {bytes,size:image.size};
});
const route=async name=>p.evaluate(d=>new Promise(resolve=>{addEventListener('hashchange',resolve,{once:true});Lab.route('career','pro-'+d)}),name);
await p.locator('[data-cr-start]').click();
await p.locator('[data-choice="0"]').click();
await route('diagnosis-0');
await p.fill('#px-initial','Насос или цилиндр');
await p.fill('#px-query','время');
await p.locator('.px-ask button').click();
await p.locator('[data-px-log="0"]').click();
await route('assembly-0');
await p.locator('[data-pa-part="0"]').click();
await route('photo-0');
await p.waitForSelector('.pp-image img');
await route('talk-0');
await p.fill('.pt-talk textarea','Behind the fence.');
await p.click('[data-pt-send]');
const prior=await p.evaluate(()=>backupTools.backup());
assert.ok(prior.data.career.active);
assert.equal(Object.keys(prior.data.pro).length,4);
await ctx.close();
p=await launch();
assert.match(await p.textContent('.version'),/4\.0 Final/);
assert.deepEqual(await p.evaluate(()=>Career.state()),prior.data.career);
assert.deepEqual(await p.evaluate(()=>Lab.get('pro',{})),prior.data.pro);
assert.equal(await p.evaluate(async()=>(await JournalDB.get('j1')).photos[0].size),journal.size);
// Simulate moving to a fresh browser after verifying in-place migration.
await ctx.close();
fs.rmSync(profile,{recursive:true,force:true});
p=await launch();
assert.equal(await p.evaluate(async()=>(await JournalDB.list()).length),0);
assert.equal(await p.evaluate(async bytes=>{
  const file=new File([Uint8Array.from(bytes)],'learn.mljournal');
  const {entries}=await JournalDB.inspectCopy(file);
  await JournalDB.merge(entries);
  return (await JournalDB.get('j1')).photos[0].size;
},journal.bytes),journal.size);
const imported=await p.evaluate(b=>{const data=backupTools.parseBackup(JSON.stringify(b)).data;backupTools.restore(data);return {p:Lab.get('pro',{}),c:Career.state()}},prior);
assert.deepEqual(imported.p,prior.data.pro);
assert.deepEqual(imported.c,prior.data.career);
await route('diagnosis-0');
assert.equal(await p.inputValue('#px-initial'),'Насос или цилиндр');
assert.ok(await p.isChecked('[data-px-log="0"]'));
await route('assembly-0');
assert.ok(await p.locator('[data-pa-part="0"].pa-done').count());
await route('photo-0');
const shot=await p.evaluate(()=>proPhotoBank[0].shots[Lab.get('pro',{})['photo/tyres'].draft.queue[0]].part);
assert.equal(await p.getAttribute('.pp-image img','alt'),shot);
await route('talk-0');await p.waitForSelector('.pt-talk');
assert.equal(await p.evaluate(()=>Lab.get('pro',{})['talk/radio'].draft.answers[0]),'Behind the fence.');
await route('field-11');
await p.selectOption('.pf-form select[name=role]','1');
await p.fill('[name=fact]','Наблюдал замер торцевого зазора.');
await p.click('[data-pf-again]');
assert.equal(await p.locator('.pf-past').count(),1);
await ctx.close();p=await launch();
assert.deepEqual(await p.evaluate(()=>Career.state()),prior.data.career);
await route('field-11');
assert.equal(await p.locator('.pf-past').count(),1);
assert.equal(await p.evaluate(async()=>(await JournalDB.get('j1')).photos[0].size),journal.size);
assert.deepEqual(errors,[]);
console.log('3.8 → 4.0 Final · карьера, 4 черновика, JSON и .mljournal с фото, обновление на месте и в новом профиле, автономный перезапуск');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await ctx?.close();fs.rmSync(profile,{recursive:true,force:true})});
