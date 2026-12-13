'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
async function main(){
 const {page,browser,errors}=await open();
 try{
  const inject=async()=>page.addScriptTag({path:path.resolve(__dirname,'..','journal-db.js')});
  await inject();
  const summary=await page.evaluate(async()=>{
   const db=JournalDB;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   async function fails(fn){
    let error;
    try{await fn()}catch(e){error=e}
    check(error&&/[А-Яа-я]/.test(error.message),'Ожидалась понятная ошибка');
   }
   const canvas=document.createElement('canvas');
   canvas.width=2048;canvas.height=1024;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#6c2fb8';ctx.fillRect(0,0,1200,1024);
   const blob=type=>new Promise(done=>canvas.toBlob(done,type));
   const imgs=[];
   for(const type of ['image/png','image/jpeg','image/webp']){
    const source=await blob(type);
    check(source.type===type,'Образец '+type);
    const normalized=await db.photo(source);
    const image=await createImageBitmap(normalized);
    check(normalized.type==='image/jpeg'&&image.width===1600&&image.height===800,'Ресайз '+type);
    image.close();
    imgs.push(normalized);
   }
   const jpg=await blob('image/jpeg');
   const marker=new Uint8Array([255,225,0,12,69,120,105,102,0,0,50,48,50,54]);
   const withExif=new Blob([jpg.slice(0,2),marker,jpg.slice(2)],{type:'image/jpeg'});
   const clean=await db.photo(withExif);
   check(!(await clean.text()).includes('Exif'),'Не удалены метаданные');
   await fails(()=>db.photo(new Blob(['JPEG'],{type:'image/jpeg'})));
   await fails(()=>db.photo(new Blob([jpg],{type:'image/png'})));
   await fails(()=>db.photo(new Blob([new Uint8Array(26*1024*1024)],{type:'image/png'})));
   const a={id:'j1',date:'2026-12-13',created:1,updated:2,machine:'Тягач',symptom:'Шум',
    conditions:'на горячую',group:'Своя группа',checks:'',cause:'',action:'',result:'',tip:'',
    lesson:'<b>Текст</b>',status:'open',photos:imgs};
   const b={...a,id:'j2',date:'2026-11-30',machine:'Самосвал',photos:[clean]};
   await db.save(a);
   await Promise.all([db.saveDraft(b),db.saveDraft({...b,machine:'',symptom:''})]);
   check((await db.getDraft()).machine===''&&(await db.getDraft()).photos[0] instanceof Blob,'Черновик');
   check((await db.list()).length===1,'Черновик попал в список');
   const file=await db.exportCopy();
   const copy=await db.inspectCopy(new File([file],'слесарь.mljournal'));
   check(copy.entries.length===1&&copy.entries[0].photos.length===3,'Копия журнала');
   const corrupt=new Uint8Array(await file.arrayBuffer());
   corrupt[45]^=127;
   await fails(()=>db.inspectCopy(new Blob([corrupt])));
   corrupt[45]^=127;corrupt[corrupt.length-10]^=1;
   await fails(()=>db.inspectCopy(new Blob([corrupt])));
   await fails(()=>db.inspectCopy(file.slice(0,-1)));
   await fails(()=>db.inspectCopy(new Blob([file,'bad'])));
   await fails(()=>db.inspectCopy(new Blob(['{}'])));
   for(const invalid of [{date:'2025-02-29'},{photos:[1]},{id:'__proto__'},{extra:true},{status:'?'},{machine:'а'.repeat(251)}]){
    await fails(()=>db.merge([b,{...a,...invalid}]));
    check(!(await db.get(b.id)),'Частичный импорт');
   }
   await db.remove(a.id);
   check((await db.merge(copy.entries)).added===1,'Импорт');
   check((await db.merge(copy.entries)).skipped===1,'Повторный импорт');
   const restored=await db.get(a.id);
   check(restored.photos[2].size===imgs[2].size,'Фото после импорта');
   await db.save({...restored,photos:[clean],machine:'Первоначальная запись'});
   const results=await Promise.all([db.merge([b,...copy.entries]),db.merge([b,...copy.entries])]);
   check(results[0].added+results[1].added===2,'Конкурентный импорт');
   const all=await db.list();
   check(all.length===3&&all[2].id===b.id,'Порядок списка');
   check((await db.get(a.id)).machine==='Первоначальная запись','Коллизия');
   check((await db.merge(copy.entries)).skipped===1,'Повтор конфликта');
   const copy2=await db.inspectCopy(await db.exportCopy());
   check(copy2.entries.length===3,'Повторная копия');
   for(const row of all)await db.remove(row.id);
   await db.merge(copy2.entries);
   check((await db.merge(copy.entries)).skipped===1,'Конфликт после переноса копии на другой ПК');
   await fails(()=>db.saveDraft(a));
   await db.clearDraft(a.id);
   await db.clearDraft(b.id,b.updated+1);
   check((await db.getDraft()).id===b.id,'Чужой черновик был удалён');
   await db.clearDraft(b.id,b.updated);
   await Promise.all([db.saveDraft(a),db.clearDraft(a.id)]);
   check((await db.getDraft())===undefined,'Черновик не очищен');
   await db.saveDraft(b);
   return {formats:imgs.length,entries:all.length,photos:all.reduce((n,e)=>n+e.photos.length,0)};
  });
  await page.reload();
  await inject();
  const saved=await page.evaluate(async()=>[(await JournalDB.list()).length,(await JournalDB.getDraft()).id]);
  assert.deepEqual(saved,[3,'j2']);
  assert.deepEqual(errors,[]);
  console.log('Журнал, фото без EXIF, черновик, проверка копий, повторный и конкурентный импорт, перезагрузка.',summary);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
