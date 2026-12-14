// Local journal. The backup is a binary envelope: magic (8 bytes), manifest
// length (uint32 LE), SHA-256 of UTF-8 JSON (32 bytes), JSON, then JPEG blobs.
// Digests detect accidental corruption, not the authorship of the archive.
(() => {
'use strict';
const MiB=1024*1024, MAX=1024*MiB, HEAD=44, MAGIC='MLJRN001', NAME='mechanic-lab-journal';
const fields=['machine','symptom','conditions','checks','cause','action','result','tip','lesson','group'];
const statuses=['open','check','done'];
const workKeys=['hours','mileage','minutes','cost','parts','level','phase'];
// 3.2 records without work keep their original content and digest on import.
function workDetails(w,count){
 const issue='Проверьте данные ремонта, уровень помощи и подписи к фото.';
 requireOk(exact(w,workKeys),issue);
 const result={};
 for(const key of workKeys.slice(0,-1)){
  requireOk(typeof w[key]==='string'&&w[key].length<=(key==='parts'?2000:64),issue);
  result[key]=w[key];
 }
 requireOk(['','solo','lead','hint'].includes(w.level)&&Array.isArray(w.phase)&&w.phase.length===count&&
  w.phase.every(v=>['','before','after','during'].includes(v)),issue);
 return {...result,phase:[...w.phase]};
}
const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true});
const toBytes=s=>encoder.encode(s);
const cache=new WeakMap(); // only normalized photos produced here or restored from this store
const hex=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
const badCopy='Копия повреждена или имеет неподдерживаемый формат. Выберите файл журнала .mljournal.';
const badImage='Не удалось прочитать снимок. Выберите неповреждённый файл JPEG, PNG или WebP.';
const notEnough='Не хватает места в хранилище браузера. Освободите место на диске или сохраните отдельную копию журнала перед удалением старых записей.';
const limit='Журнал превысит лимит копии в 1 ГиБ, 32 МиБ описаний или 10 000 записей. Сначала сохраните копию и освободите место.';
class JournalError extends Error {}
function requireOk(ok,message=badCopy){if(!ok)throw new JournalError(message)}
function explain(err,fallback){
 if(err instanceof JournalError)return err;
 if(err?.name==='QuotaExceededError')return new JournalError(notEnough);
 if(err?.name==='SecurityError'||err?.name==='InvalidStateError')return new JournalError('Хранилище недоступно. Разрешите браузеру сохранять данные на этом устройстве.');
 return new JournalError(fallback);
}
async function hash(bytes){
 requireOk(globalThis.crypto?.subtle,'Для проверки целостности откройте приложение локально или через HTTPS в современном браузере.');
 return new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
}
const isID=id=>typeof id==='string'&&/^j[A-Za-z0-9]{1,127}$/.test(id);
const isStamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
function record(v){
 const issue='Проверьте формат полей, дату и статус записи журнала.';
 const keys=['id','date','created','updated',...fields,'status','photos'];
 if(v&&Object.hasOwn(v,'work'))keys.push('work');
 if(v&&Object.hasOwn(v,'review'))keys.push('review');
 requireOk(exact(v,keys)&&isID(v.id)&&isStamp(v.created)&&isStamp(v.updated)&&statuses.includes(v.status),issue);
 const date=v.date;
 requireOk(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date,issue);
 const out={id:v.id,date,created:v.created,updated:v.updated};
 for(const name of fields){
  const n=name==='machine'?250:12000;
  requireOk(typeof v[name]==='string'&&v[name].length<=n,'Название машины должно занимать до 250 знаков, каждое текстовое поле до 12 000 знаков.');
  out[name]=v[name];
 }
 requireOk(Array.isArray(v.photos)&&v.photos.length<=8,'В одной записи можно сохранить до 8 снимков.');
 if(Object.hasOwn(v,'work'))out.work=workDetails(v.work,v.photos.length);
 if(Object.hasOwn(v,'review')){
  const r=v.review;
  requireOk(exact(r,['step','due'])&&Number.isInteger(r.step)&&r.step>=0&&r.step<=5&&isStamp(r.due),issue);
  out.review={step:r.step,due:r.due};
 }
 return {...out,status:v.status,photos:[...v.photos]};
}
// Read dimensions before handing compressed input to a decoder.
function dimensions(data,canonical=false){
 const d=new DataView(data), u=new Uint8Array(data);
 const marker=(pos,len)=>String.fromCharCode(...u.subarray(pos,pos+len));
 let w,h,format;
 if(u[0]===255&&u[1]===216){
  format='image/jpeg';
  let i=2;
  while(i+4<=u.length&&u[i++]===255){
   while(u[i]===255)i++;
   const code=u[i++];
   if(code===0xda||code===0xd9)break;
   const n=d.getUint16(i);
   requireOk(n>=2&&i+n<=u.length,badImage);
   if(canonical&&code>=0xe1&&code<=0xef)requireOk(code===0xe2&&marker(i+2,11)==='ICC_PROFILE',badCopy);
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(code)){
    requireOk(n>=8,badImage);
    h=d.getUint16(i+3);w=d.getUint16(i+5);
   }
   i+=n;
  }
 }else if(u.length>=24&&d.getUint32(0)===0x89504e47&&d.getUint32(4)===0x0d0a1a0a&&marker(12,4)==='IHDR'){
  format='image/png';w=d.getUint32(16);h=d.getUint32(20);
 }else if(u.length>=30&&marker(0,4)==='RIFF'&&marker(8,4)==='WEBP'){
  format='image/webp';
  const kind=marker(12,4);
  if(kind==='VP8X'){
   w=1+(d.getUint32(24,true)&0xffffff);h=1+(d.getUint32(26,true)>>>8);
  }else if(kind==='VP8L'&&u[20]===47){
   const bits=d.getUint32(21,true);
   w=(bits&16383)+1;h=((bits>>>14)&16383)+1;
  }else if(kind==='VP8 '){
   w=d.getUint16(26,true)&16383;h=d.getUint16(28,true)&16383;
  }
 }
 requireOk(w&&h,badImage);
 requireOk(w*h<=50000000&&Math.max(w,h)<=20000,'Снимок слишком большой. Уменьшите его до 50 мегапикселей и 20 000 пикселей по длинной стороне.');
 if(canonical)requireOk(format==='image/jpeg'&&Math.max(w,h)<=1600&&u.at(-2)===255&&u.at(-1)===217,badCopy);
 return format;
}
async function decode(blob){
 if(typeof createImageBitmap==='function')return createImageBitmap(blob);
 const url=URL.createObjectURL(blob);
 try{
  const img=new Image();
  img.src=url;
  await img.decode();
  return img;
 }finally{URL.revokeObjectURL(url)}
}
async function photo(file){
 let pic;
 try{
  requireOk(file instanceof Blob&&file.size>0,badImage);
  requireOk(file.size<=25*MiB,'Размер одного снимка до 25 МиБ. Сожмите файл перед добавлением.');
  const mime=dimensions(await file.arrayBuffer());
  requireOk(!file.type||file.type===mime||file.type==='image/jpg'&&mime==='image/jpeg',badImage);
  pic=await decode(file.slice(0,file.size,mime));
  const scale=Math.min(1,1600/Math.max(pic.width,pic.height));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(pic.width*scale));c.height=Math.max(1,Math.round(pic.height*scale));
  const ctx=c.getContext('2d',{alpha:false});
  ctx.imageSmoothingQuality='high';ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
  ctx.drawImage(pic,0,0,c.width,c.height);
  // A fresh canvas discards GPS, camera metadata and the original filename.
  const result=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.88));
  requireOk(result&&result.type==='image/jpeg'&&result.size>0&&result.size<=8*MiB,badImage);
  cache.set(result,hex(await hash(await result.arrayBuffer())));
  return result;
 }catch(e){throw explain(e,badImage)}finally{pic?.close?.()}
}
function open(){
 return new Promise((resolve,reject)=>{
  requireOk(window.indexedDB,'Браузер не поддерживает локальный журнал. Откройте страницу в актуальном браузере с разрешением хранения данных.');
  let blocked=false;
  const req=indexedDB.open(NAME,1);
  req.onupgradeneeded=()=>{
   req.result.createObjectStore('entries',{keyPath:'entry.id'});
   req.result.createObjectStore('draft');
  };
  req.onblocked=()=>{blocked=true;reject(new JournalError('Закройте другие вкладки журнала и повторите действие.'))};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result;
   db.onversionchange=()=>db.close();
   if(blocked)db.close();else resolve(db);
  };
 });
}
// No await between the read and the writes. Only transaction completion counts
// as success, including when the browser rejects the last write for quota.
async function run(storeName,mode,work){
 let db;
 try{
  db=await open();
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction(storeName,mode),store=tx.objectStore(storeName);
   let result,problem;
   tx.onabort=()=>reject(problem||tx.error);
   tx.onerror=e=>{problem??=e.target.error};
   tx.oncomplete=()=>resolve(result);
   const request=(req,fn)=>{
    req.onsuccess=()=>{
     try{result=fn(req.result)}
     catch(err){problem=err;tx.abort()}
    };
   };
   try{work(store,request)}catch(err){problem=err;tx.abort()}
  });
 }catch(e){throw explain(e,'Не удалось открыть или изменить журнал. Проверьте доступ к хранилищу браузера и свободное место.')}
 finally{db?.close()}
}
function unpack(row){
 if(!row)return;
 row.entry.photos.forEach((photo,i)=>cache.set(photo,row.hashes[i]));
 return row.entry;
}
async function prepare(e){
 const hashes=[];
 for(const [i,original] of e.photos.entries()){
  requireOk(original instanceof Blob,badImage);
  const blob=cache.has(original)?original:await photo(original);
  e.photos[i]=blob;hashes.push(cache.get(blob));
 }
 const descriptor={...e,photos:e.photos.map((b,i)=>({size:b.size,hash:hashes[i]}))};
 const encoded=toBytes(JSON.stringify(descriptor));
 return {entry:e,hashes,origin:e.id,
  digest:hex(await hash(toBytes(JSON.stringify({...descriptor,id:''})))),
  metadata:encoded.length+129,payload:e.photos.reduce((a,b)=>a+b.size,0)};
}
function checkLimit(rows){
 let n=0,meta=256,total=0;
 for(const row of rows){n++;meta+=row.metadata;total+=row.payload}
 requireOk(n<=10000&&meta<=32*MiB&&total+meta+HEAD<=MAX,limit);
}
const rows=()=>run('entries','readonly',(s,q)=>q(s.getAll(),all=>all));
async function list(){
 return (await rows()).map(unpack).sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated);
}
function get(id){return run('entries','readonly',(s,q)=>q(s.get(id),unpack))}
function remove(id){return run('entries','readwrite',(s,q)=>q(s.delete(id),()=>undefined))}
async function save(input,expected){
 const row=await prepare(record(input));
 return run('entries','readwrite',(s,q)=>q(s.getAll(),all=>{
  const map=new Map(all.map(r=>[r.entry.id,r])),id=row.entry.id;
  requireOk(expected===undefined||(map.get(id)?.entry.updated??null)===expected,
   'В другой вкладке запись уже изменилась. Скопируйте свои правки и проверьте последнюю версию.');
  row.origin=map.get(id)?.origin||id;
  map.set(id,row);checkLimit(map.values());
  s.put(row);
  return row.entry;
 }));
}
// Serialize drafts including asynchronous photo conversion. An older delayed
// write may never resurrect a draft after clearDraft.
let tail=Promise.resolve();
function enqueue(fn){
 const next=tail.then(fn);
 tail=next.catch(()=>{});
 return next;
}
const getDraft=()=>enqueue(()=>run('draft','readonly',(s,q)=>q(s.get(1),unpack)));
async function saveDraft(input,expected){
 const e=record(input);
 return enqueue(async()=>{
  const row=await prepare(e);
  return run('draft','readwrite',(s,q)=>q(s.get(1),saved=>{
   const current=saved?.entry;
   requireOk((!current||current.id===e.id)&&(expected===undefined||(current?.updated??null)===expected),
    'Уже есть изменения в другой вкладке. Сохраните этот случай перед выходом.');
   s.put(row,1);
   return e;
  }));
 });
}
const clearDraft=(id,expected)=>enqueue(()=>run('draft','readwrite',(s,q)=>q(s.get(1),saved=>{
 const current=saved?.entry;
 if(current?.id===id&&(expected===undefined||current.updated===expected))s.delete(1);
})));

async function exportCopy(){
 try{
  const all=await rows(),parts=[];
  const entries=all.map(({entry:e,hashes})=>({...e,photos:e.photos.map((blob,i)=>{
   parts.push(blob);return {size:blob.size,hash:hashes[i]};
  })}));
  const data=toBytes(JSON.stringify({created:new Date().toISOString(),entries}));
  const prefix=new Uint8Array(HEAD);
  prefix.set(toBytes(MAGIC));
  new DataView(prefix.buffer).setUint32(8,data.byteLength,true);
  prefix.set(await hash(data),12);
  const copy=new Blob([prefix,data,...parts],{type:'application/octet-stream'});
  requireOk(data.byteLength<=32*MiB&&copy.size<=MAX,limit);
  return copy;
 }catch(e){throw explain(e,'Не удалось собрать файл журнала. Закройте лишние вкладки и попробуйте ещё раз.')}
}
async function inspectCopy(file){
 try{
  requireOk(file instanceof Blob&&file.size>=HEAD);
  requireOk(file.size<=MAX,limit);
  const head=await file.slice(0,HEAD).arrayBuffer(),size=new DataView(head).getUint32(8,true);
  requireOk(decoder.decode(head.slice(0,8))===MAGIC&&size>0&&size<=32*MiB&&HEAD+size<=file.size);
  const raw=await file.slice(HEAD,HEAD+size).arrayBuffer();
  requireOk(hex(await hash(raw))===hex(new Uint8Array(head,12)));
  const data=JSON.parse(decoder.decode(raw));
  requireOk(exact(data,['created','entries'])&&typeof data.created==='string'&&Number.isFinite(Date.parse(data.created))&&new Date(data.created).toISOString()===data.created);
  requireOk(Array.isArray(data.entries)&&data.entries.length<=10000);
  const ids=new Set(),entries=[];
  let pos=HEAD+size;
  for(const candidate of data.entries){
   const item=record(candidate);
   requireOk(!ids.has(item.id));ids.add(item.id);
   for(const [i,meta] of item.photos.entries()){
    requireOk(exact(meta,['size','hash'])&&Number.isSafeInteger(meta.size)&&meta.size>0&&meta.size<=8*MiB&&pos+meta.size<=file.size);
    requireOk(typeof meta.hash==='string'&&/^[0-9a-f]{64}$/.test(meta.hash));
    const rawPhoto=await file.slice(pos,pos+meta.size).arrayBuffer();
    pos+=meta.size;
    requireOk(hex(await hash(rawPhoto))===meta.hash);
    dimensions(rawPhoto,true);
    // Own the bytes: replacing or removing the selected file must not affect
    // the photos between inspection and import.
    const blob=new Blob([rawPhoto],{type:'image/jpeg'});
    const image=await decode(blob);
    try{requireOk(image.width>0&&image.height>0&&image.width<=1600&&image.height<=1600)}
    finally{image.close?.()}
    cache.set(blob,meta.hash);
    item.photos[i]=blob;
   }
   entries.push(item);
  }
  requireOk(pos===file.size);
  return {entries,created:data.created};
 }catch(e){throw explain(e,badCopy)}
}
async function merge(items){
 requireOk(Array.isArray(items)&&items.length<=10000);
 const entries=items.map(record),incoming=[];
 for(const e of entries)incoming.push(await prepare(e));
 return run('entries','readwrite',(s,q)=>q(s.getAll(),all=>{
  const byId=new Map(all.map(r=>[r.entry.id,r]));
  const existing=new Set(all.flatMap(r=>[r.entry.id+':'+r.digest,r.origin+':'+r.digest]));
  const pending=[];
  for(const row of incoming){
   const key=row.origin+':'+row.digest;
   if(existing.has(key))continue;
   if(byId.has(row.origin)){
    const alt='jCopy'+row.digest;
    let n=0,id=alt;
    // A previous conflict may itself have travelled through another backup,
    // where only its new public id (not the private origin) is available.
    while(byId.has(id)&&byId.get(id).digest!==row.digest)id=alt+(++n);
    if(byId.has(id))continue;
    row.entry.id=id;
   }
   byId.set(row.entry.id,row);
   existing.add(key);existing.add(row.entry.id+':'+row.digest);
   pending.push(row);
  }
  checkLimit(byId.values());
  for(const row of pending)s.add(row);
  return {added:pending.length,skipped:incoming.length-pending.length};
 }));
}
window.JournalDB={list,get,save,remove,photo,exportCopy,inspectCopy,merge,getDraft,saveDraft,clearDraft};
})();
