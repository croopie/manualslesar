(() => {
'use strict';
const {esc,icon,route,modal,download}=Lab;
const db=window.JournalDB;
const labels={open:'В работе',check:'Проверить',done:'Решено'};
const levelLabels={solo:'Самостоятельно',hint:'С подсказкой',lead:'С наставником'};
const phaseLabels={before:'До ремонта',during:'В процессе',after:'После ремонта'};
const workFields=[['hours','Моточасы','3 842 мото-ч'],['mileage','Пробег','120 000 км'],['minutes','Время работы','1 ч 20 мин'],['cost','Стоимость деталей','46 €'],['parts','Что установили и номера запчастей','Фильтр, номер по каталогу']];
const displayWork=c=>c.work?[
 ...workFields.filter(([k])=>c.work[k]).map(([k,title])=>[title,c.work[k]]),
 ...(c.work.level?[['Участие в работе',levelLabels[c.work.level]]]:[])
]:[];
const groups=['Механика','Двигатель','КПП','Гидравлика','Другое'];
const fields=[
 ['conditions','Когда проявляется','На холодную, под нагрузкой или после прогрева?'],
 ['checks','Что проверили','Условия, показания, единицы и норма для этой модели'],
 ['cause','Почему это произошло','Отделите подтверждённую причину от предположения'],
 ['tip','Что подсказал коллега','Почему проверили именно это? Что исключили?'],
 ['lesson','Что я понял','Какой признак замечу в следующий раз?']
];
const today=()=>{
 const t=new Date();
 return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
};
const dateText=t=>t===today()?'Сегодня':t.split('-').reverse().join('.');
const snippet=(s,n=160)=>s.length>n?s.slice(0,n)+'…':s;
const link=id=>'#journal/'+id;
const tag=c=>'<span class="jr-state jr-'+c.status+'">'+labels[c.status]+'</span>';
function fresh(guide){
 const time=Date.now();
 return {id:'j'+time.toString(36)+Math.random().toString(36).slice(2),created:time,updated:time,date:today(),status:'open',
  machine:'',symptom:guide?.title||'',conditions:'',group:guide?.group||'',checks:'',cause:'',action:'',result:'',tip:'',lesson:'',photos:[]};
}
const back='<a class="text-link" href="#journal">'+icon('back',17)+' Все записи</a>';
const toolbar='<div class="jr-toolbar"><a href="#journal/new" class="btn primary">＋ Записать случай</a><a class="btn" href="#journal/backup">'+icon('download',17)+' Копия с фото</a></div>';
const problem=e=>e?.message||'Не удалось открыть данные в этом браузере.';
const format=c=>['Бортовой журнал · '+dateTextFull(c.date),c.machine+' · '+labels[c.status],c.group,'Симптом — '+c.symptom,
 ...[...fields.slice(0,3),['action','Что сделали'],['result','Контроль'],...fields.slice(3)].filter(([k])=>c[k]).map(([k,label])=>label+' — '+c[k]),
 ...displayWork(c).map(([label,v])=>label+' — '+v),
 'Снимков в журнале — '+c.photos.length+'. В текстовый файл фотографии не входят.'].filter(Boolean).join('\n\n');
const dateTextFull=t=>t.split('-').reverse().join('.');
let stop=()=>{},pendingSave=Promise.resolve();
const files=new Set();
function release(){
 stop();stop=()=>{};
 files.forEach(url=>URL.revokeObjectURL(url));files.clear();
}
function localURL(blob){
 const url=URL.createObjectURL(blob);files.add(url);return url;
}
function shortLink(c){
 return '<a href="'+link(c.id)+'" class="jr-mini"><strong>'+esc(c.machine)+'</strong> · '+esc(snippet(c.symptom,100))+' <small>'+dateText(c.date)+' · '+labels[c.status]+'</small></a>';
}
function imageViewer(blob,i){
 const url=localURL(blob);
 const pane=modal('Снимок '+(i+1),'<img class="jr-large" alt="Снимок из бортового журнала" src="'+url+'"><div class="flow-btns"><a class="btn light" href="'+url+'" download="photo-'+(i+1)+'.jpg">Сохранить снимок</a></div>');
 pane.closest('dialog').addEventListener('close',()=>{URL.revokeObjectURL(url);files.delete(url)},{once:true});
}
function confirmation(title,detail,action,run){
 const pane=modal(title,'<p>'+esc(detail)+'</p><div class="flow-btns"><button class="btn" data-no>Отмена</button><button class="btn primary" data-yes>'+esc(action)+'</button></div><p role="status"></p>');
 const dlg=pane.closest('dialog');
 pane.querySelector('[data-no]').onclick=()=>dlg.close();
 pane.querySelector('[data-yes]').onclick=async e=>{
  e.target.disabled=true;
  try{await run();if(dlg.open&&pane.isConnected)dlg.close()}
  catch(err){pane.querySelector('[role=status]').textContent=problem(err);e.target.disabled=false}
 };
}
// Backups containing workshop data stay separate from training results.
function transfer(root,entries,draft){
 root.innerHTML=back+`<section class="panel jr-transfer">
  <h2>Копия журнала с фотографиями</h2>
  <p>Записей — ${entries.length}. Снимков — ${entries.reduce((n,c)=>n+c.photos.length,0)}. Включены все сохранённые случаи на этом устройстве.</p>
  ${draft?'<p class="jr-warning">Остался черновик. <a href="#journal/draft">Сохраните его</a>, если хотите включить в копию.</p>':''}
  <p>Сохраните файл перед заменой тренажёра или очисткой браузера. Файл содержит рабочие записи и фото без шифрования. Храните его в защищённом месте.</p>
  <div class="flow-btns"><button class="btn primary" id="jr-export" ${entries.length?'':'disabled'}>${icon('download',18)} Скачать .mljournal</button><button class="btn" id="jr-pick">Импортировать копию</button>
  <input type="file" hidden id="jr-import" accept=".mljournal,application/octet-stream"></div>
  <div role="status" id="jr-transfer-status"></div>
  <h3>Перенос на другое устройство</h3><p>Откройте там этот раздел и выберите файл .mljournal. Импорт добавляет записи и пропускает повторы. Если версии различаются, обе сохранятся.</p>
  <a class="text-link" href="#progress/backup">Отдельная копия учёбы и карточек →</a></section>`;
 const exportBtn=root.querySelector('#jr-export'),pick=root.querySelector('#jr-pick'),input=root.querySelector('#jr-import'),status=root.querySelector('#jr-transfer-status');
 const busy=on=>{pick.disabled=on;exportBtn.disabled=on||!entries.length};
 exportBtn.onclick=async()=>{
  busy(true);status.textContent='Собираю записи и снимки…';
  try{
   const blob=await db.exportCopy();
   if(!root.isConnected)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mechanic-'+today()+'.mljournal';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   status.textContent='Копия подготовлена. Проверьте папку загрузок.';
  }catch(e){status.textContent=problem(e)}finally{busy(false)}
 };
 pick.onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0];input.value='';if(!file)return;
  busy(true);status.textContent='Проверяю копию…';
  try{
   const copy=await db.inspectCopy(file);
   const n=copy.entries.reduce((sum,r)=>sum+r.photos.length,0);
   status.innerHTML='<div class="learn-box"><strong>Копия от '+esc(new Date(copy.created).toLocaleString('ru-RU'))+'</strong><p>Записей — '+copy.entries.length+'. Фотографий — '+n+'.</p><div class="flow-btns"><button class="btn primary" id="jr-merge">Добавить в журнал</button><button class="btn" id="jr-cancel">Отмена</button></div></div>';
   status.querySelector('#jr-cancel').onclick=()=>{status.replaceChildren();busy(false)};
   status.querySelector('#jr-merge').onclick=async()=>{
    status.textContent='Добавляю записи…';
    try{
     const {added,skipped}=await db.merge(copy.entries);
     if(!root.isConnected)return;
     transfer(root,await db.list(),draft);
     root.querySelector('#jr-transfer-status').innerHTML='<div class="learn-box good">Добавлено — '+added+'. Повторов пропущено — '+skipped+'. <a href="#journal">К записям</a></div>';
    }catch(err){status.textContent=problem(err);busy(false)}
   };
  }catch(e){status.textContent=problem(e);busy(false)}
 };
}
function listing(root,entries,draft,key){
 const day=entries.filter(c=>c.date===today());
 root.innerHTML=`<div class="jr-tools">${toolbar}<a class="text-link" href="#guide">Найти по симптому →</a></div>
  ${draft?'<div class="jr-draft"><a href="#journal/draft"><strong>Продолжить черновик</strong> · '+esc(snippet([draft.machine,draft.symptom].filter(Boolean).join(' · ')||'Новый случай',85))+'</a><button class="text-link" id="jr-discard">Убрать</button></div>':''}
  <div class="jr-counters">
   <button data-jfilter="today"><b>${day.length}</b> Сегодня</button>
   <button data-jfilter="done"><b>${day.filter(c=>c.status==='done').length}</b> Решено сегодня</button>
   <button data-jfilter="todo"><b>${entries.filter(c=>c.status!=='done').length}</b> Ждут решения или проверки</button>
  </div>
  <section class="jr-listing"><div class="jr-filters">
   <input type="search" id="jr-query" aria-label="Поиск по своим записям" placeholder="Машина, симптом, решение…">
   <select id="jr-filter" aria-label="Статус"><option value="">Все статусы</option>${Object.entries(labels).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')}<option value="todo">Все незакрытые</option></select>
   <input type="date" aria-label="Дата случая" id="jr-date">
  </div>
  <div class="jr-between"><span class="muted fine" id="jr-total" aria-live="polite"></span><button class="text-link" id="jr-all">Сбросить фильтры</button></div>
  <div class="jr-list"></div></section>
  <p class="muted fine">Фотографии и текст хранятся в браузере. Перед обновлением сохраните копию журнала. Для результатов учёбы используется отдельный JSON.</p>`;
 const $=s=>root.querySelector(s);
 if(draft)$('#jr-discard').onclick=()=>confirmation('Убрать черновик?','Несохранённые изменения и снимки черновика будут удалены. Сохранённые случаи останутся в журнале.','Убрать',async()=>{await db.clearDraft(draft.id,draft.updated);route('journal')});
 const query=$('#jr-query'),filter=$('#jr-filter'),date=$('#jr-date'),dest=$('.jr-list');
 let limit=24;
 const thumbs=new Map();
 function preview(c){
   if(!c.photos.length)return '';
   if(!thumbs.has(c.id))thumbs.set(c.id,localURL(c.photos[0]));
   return '<span class="jr-thumb"><img loading="lazy" alt="" src="'+thumbs.get(c.id)+'"><span>'+c.photos.length+'</span></span>';
 }
 function update(){
  const results=findTerms.records(entries.filter(c=>(!date.value||c.date===date.value)&&(!filter.value||c.status===filter.value||filter.value==='todo'&&c.status!=='done')),query.value);
  $('#jr-total').textContent='Показано '+Math.min(limit,results.length)+' из '+results.length+' · всего в журнале '+entries.length;
  $('#jr-all').hidden=!(query.value||date.value||filter.value);
  dest.innerHTML=results.slice(0,limit).map(c=>`<a class="panel jr-row" href="${link(c.id)}">
    <div><div class="jr-row-meta">${tag(c)} <small>${dateText(c.date)}${c.group?' · '+esc(c.group):''}</small></div><h3>${esc(snippet(c.machine,85))}</h3>
    <p>${esc(snippet(c.symptom,180))}</p>${c.action?'<p class="muted fine">Сделано — '+esc(snippet(c.action,130))+'</p>':''}</div>${preview(c)}${icon('next',17)}</a>`).join('')||
    (entries.length?'<div class="panel"><h3>Ничего не найдено</h3><p>Уберите дату или попробуйте часть названия.</p></div>':
    '<div class="panel jr-start"><span class="tile">'+icon('journal',24)+'</span><h2>Первый случай за смену</h2><p>Сохраните машину и что заметили. После разговора с мастером допишите, как он отличил одну причину от другой и что изменилось после работы.</p><a class="text-link" href="#journal/new">Сделать запись →</a></div>');
  if(limit<results.length){
   const more=document.createElement('button');more.className='btn';more.textContent='Показать ещё';more.onclick=()=>{limit+=24;update()};dest.append(more);
  }
 }
 for(const el of [query,filter,date])el.oninput=()=>{limit=24;update()};
 function preset(key){
  query.value='';date.value=key==='today'||key==='done'?today():'';
  filter.value=key==='today'?'':key;limit=24;update();
 }
 root.querySelectorAll('[data-jfilter]').forEach(b=>b.onclick=()=>preset(b.dataset.jfilter));
 $('#jr-all').onclick=()=>preset('');
 preset(key||'');
}

function edit(root,c,entries,restored){
 const existing=entries.find(x=>x.id===c.id);
 const w=c.work||{}, phases=c.photos.map((_,i)=>w.phase?.[i]||'');
 const opts=(labels,current)=>Object.entries(labels).map(([key,val])=>'<option value="'+key+'" '+(key===current?'selected':'')+'>'+val+'</option>').join('');
 const block=(key,label,placeholder,n=2)=>`<label class="jr-input"><span>${label}</span><textarea rows="${n}" maxlength="12000" name="${key}" placeholder="${placeholder}" ${key==='symptom'?'required':''}>${esc(c[key])}</textarea></label>`;
 const machines=[...new Set(entries.map(x=>x.machine))].slice(0,100);
 const options=[...new Set([...groups,c.group].filter(Boolean))];
 root.innerHTML=`<div class="jr-between">${back}<span class="muted fine" id="jr-save-note" role="status">${restored?'Черновик восстановлен':''}</span></div>
 <form id="jr-editor" class="panel">
  <div class="jr-split"><label class="jr-input"><span>Машина *</span><input name="machine" maxlength="250" type="text" placeholder="Например, погрузчик № 7" required list="jr-machines" value="${esc(c.machine)}"></label>
    <datalist id="jr-machines">${machines.map(m=>'<option value="'+esc(m)+'"></option>').join('')}</datalist>
    <label class="jr-input"><span>Дата работы</span><input name="date" type="date" required value="${c.date}"></label></div>
  ${block('symptom','Что случилось? *','Например, после прогрева стрела поднимается медленно')}
  <div class="jr-split"><label class="jr-input"><span>Статус</span><select name="status">${Object.keys(labels).map(s=>'<option value="'+s+'" '+(s===c.status?'selected':'')+'>'+labels[s]+'</option>').join('')}</select></label>
  <label class="jr-input"><span>Система</span><select name="group"><option value="">Не выбрана</option>${options.map(g=>'<option '+(c.group===g?'selected':'')+'>'+esc(g)+'</option>').join('')}</select></label></div>
  <div class="jr-picture-tools">
   <button type="button" class="btn light" id="jr-pictures">${icon('camera',19)} Добавить фото</button>
   <input hidden type="file" id="jr-files" multiple accept="image/jpeg,image/png,image/webp">
   <span class="muted fine" id="jr-photo-count"></span>
   <div class="jr-photo-list"></div>
   <span id="jr-image-note" class="fine" role="status"></span>
  </div>
  <div class="jr-split half">
   ${block('action','Что сделали','Какое действие помогло?')}
   ${block('result','Как проверили результат','Повторили в тех же условиях. Что изменилось?')}
  </div>
  <details id="jr-why" ${fields.some(([k])=>c[k])?'open':''}><summary>Разобраться, почему помогло</summary>
   <p class="muted">Спросите мастера, по какому признаку он исключил другую причину. Запишите ответ своими словами.</p>
   ${fields.map(f=>block(...f)).join('')}
  </details>
  <details id="jr-work" ${displayWork(c).length?'open':''}>
   <summary>Учёт работ и запчастей</summary>
   <div class="jr-split half">${workFields.slice(0,-1).map(([key,label,example])=>`<label class="jr-input"><span>${label}</span><input name="${key}" type="text" maxlength="64" value="${esc(w[key])}" placeholder="${example}"></label>`).join('')}</div>
   <label class="jr-input">Запчасти и номера по каталогу<textarea rows="2" name="parts" maxlength="2000" placeholder="Название, артикул, количество">${esc(w.parts)}</textarea></label>
   <label class="jr-input">Как выполнили работу<select name="level"><option value="">Пока не указано</option>${opts(levelLabels,w.level)}</select></label>
  </details>
  <div id="jr-errors" role="alert"></div>
  <div class="jr-save"><button type="submit" class="btn primary" id="jr-save">Сохранить случай</button>
   <button type="button" class="text-link" id="jr-related">Найти похожее</button><a class="text-link" href="#journal">К списку</a></div>
 </form>
 <p class="muted fine">Достаточно указать машину и симптом. Используйте только разрешённые на работе снимки без персональных данных. Оригиналы останутся у вас. В журнал попадает уменьшенная копия.</p>`;
 const $=s=>root.querySelector(s),form=$('#jr-editor'),control=k=>form.elements.namedItem(k),note=$('#jr-save-note');
 let draftStamp=restored?c.updated:null;
 let dirty=false,timer=0,saving=false,processing=false,open=true,lastWrite=Promise.resolve(),version=0;
 const values=()=>{
  const row={...c,updated:Date.now(),photos:[...c.photos]};
  for(const k of ['date','machine','status','group','symptom','action','result',...fields.map(f=>f[0])])row[k]=control(k).value;
  if(!row.date)row.date=c.date;
  if(c.review&&['checks','cause','result','symptom','status','date'].some(key=>row[key]!==c[key]))delete row.review;
  const work=Object.fromEntries([...workFields.map(([k])=>k),'level'].map(k=>[k,control(k).value]));
  if(Object.values(work).some(Boolean)||phases.some(Boolean))row.work={...work,phase:[...phases]};
  else delete row.work;
  return row;
 };
 function flush(){
  clearTimeout(timer);
  if(!dirty||saving)return;
  dirty=false;
  const data=values(),seq=++version,previous=draftStamp;
  data.updated=draftStamp=Math.max(data.updated,(previous??0)+1);
  lastWrite=db.saveDraft(data,previous).then(()=>{if(seq===version&&!dirty&&!saving)note.textContent='Черновик на устройстве'}).catch(err=>{
   if(seq===version){draftStamp=previous;note.textContent='Не удалось сохранить черновик. '+problem(err);dirty=true}
  });
 }
 function touch(){
  if(saving||!open)return;
  dirty=true;note.textContent='Сохраняю черновик…';clearTimeout(timer);timer=setTimeout(flush,350);
 }
 const hide=()=>{if(document.hidden)flush()};
 const leave=e=>{if(processing||saving){e.preventDefault();e.returnValue=true}};
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('beforeunload',leave);
 window.addEventListener('pagehide',flush);
 stop=()=>{
  flush();open=false;document.removeEventListener('visibilitychange',hide);
  window.removeEventListener('beforeunload',leave);window.removeEventListener('pagehide',flush);
 };
 form.oninput=()=>{touch();$('#jr-errors').textContent=''};
 control('status').onchange=()=>{
   if(existing&&existing.status!=='done'&&control('status').value==='done'&&control('date').value===existing.date&&existing.date!==today()){
    control('date').value=today();$('#jr-errors').textContent='Дата работы обновлена на сегодня. При необходимости измените её перед сохранением.';
   }
   touch();
 };
 function photos(){
  const area=$('.jr-photo-list');
  area.querySelectorAll('img').forEach(img=>{URL.revokeObjectURL(img.src);files.delete(img.src)});
  area.innerHTML=c.photos.map((p,i)=>`<figure><button type="button" class="jr-enlarge" aria-label="Открыть фото ${i+1}" data-show="${i}"><img alt="" src="${localURL(p)}"></button><button class="jr-minus" type="button" aria-label="Убрать фото ${i+1}" data-minus="${i}">${icon('close',15)}</button><select aria-label="Этап на снимке ${i+1}" data-phase="${i}"><option value="">Этап</option>${opts(phaseLabels,phases[i])}</select></figure>`).join('');
  area.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>imageViewer(c.photos[+b.dataset.show],+b.dataset.show));
  area.querySelectorAll('[data-phase]').forEach(s=>s.onchange=()=>{phases[+s.dataset.phase]=s.value;touch()});
  area.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{phases.splice(+b.dataset.minus,1);c.photos.splice(+b.dataset.minus,1);photos();touch();flush()});
  $('#jr-photo-count').textContent=c.photos.length+' / 8 · JPEG, PNG, WebP';
  $('#jr-pictures').disabled=processing||c.photos.length>=8;
 }
 photos();
 $('#jr-pictures').onclick=()=>$('#jr-files').click();
 $('#jr-files').onchange=async e=>{
  const queue=[...e.target.files];e.target.value='';if(!queue.length)return;
  processing=true;$('#jr-save').disabled=true;$('#jr-pictures').disabled=true;
  const msg=$('#jr-image-note'),errors=[];
  msg.textContent='Подготавливаю фото. Дождитесь миниатюры перед выходом.';
  try{
    for(const file of queue){
      if(c.photos.length>=8){errors.push('Остальные снимки не добавлены. Максимум 8 на случай.');break}
      try{
       const photo=await db.photo(file);if(!open)return;c.photos.push(photo);phases.push('');touch();flush();
      }catch(err){errors.push(problem(err))}
    }
  }finally{
   processing=false;if(open){photos();$('#jr-save').disabled=false;msg.textContent=[...new Set(errors)].join(' ')}
  }
 };
 $('#jr-related').onclick=()=>{flush();openWorkshopSearch(control('symptom').value.trim()||control('machine').value)};
 form.onsubmit=async e=>{
  e.preventDefault();if(processing||saving)return;
  for(const k of ['machine','symptom']){
    if(!control(k).value.trim()){$('#jr-errors').textContent='Укажите машину и симптом.';control(k).focus();return}
  }
  const row=values();
  for(const k of Object.keys(row))if(typeof row[k]==='string')row[k]=row[k].trim();
  flush();saving=true;form.inert=true;$('#jr-save').disabled=true;note.textContent='Сохраняю запись…';
  const write=lastWrite.then(async()=>{
   row.updated=Math.max(row.updated,(existing?.updated??0)+1);
   await db.save(row,existing?.updated??null);
   if(draftStamp!==null)await db.clearDraft(row.id,draftStamp);
  });
  pendingSave=write.catch(()=>{});
  try{
   await write;dirty=false;
   if(root.isConnected)route('journal',row.id);
  }catch(err){$('#jr-errors').textContent=problem(err);note.textContent='Проверьте сохранение';saving=false;form.inert=false;$('#jr-save').disabled=false}
 };
}
function details(root,c,entries,draft){
 const $=s=>root.querySelector(s);
 const steps=[['conditions','Условия'],['checks','Что проверили'],['cause','Причина'],['action','Что сделали'],['result','Как убедились'],['tip','Подсказка коллеги'],['lesson','Мой вывод']];
 const suggested=findTerms.symptoms(fieldGuide,c.symptom).slice(0,3);
 const similar=findTerms.records(entries.filter(x=>x.id!==c.id),c.symptom).slice(0,3);
 const haveEvidence=!!(c.cause&&c.checks&&c.result);
 const heading=haveEvidence?'Сможете объяснить без подсказки?':!c.checks?'По какому признаку выбрали эту проверку?':!c.cause?'Что объясняет результат проверки?':'Как убедились, что причина устранена?';
 root.innerHTML=`<div class="jr-between">${back}<button class="btn light" data-go="journal" data-detail="edit-${c.id}">Изменить</button></div>
  <div class="jr-columns">
   <section class="panel jr-detail">
    <div class="jr-row-meta">${tag(c)} <small>${dateTextFull(c.date)}${c.group?' · '+esc(c.group):''}</small></div>
    <h2>${esc(c.machine)}</h2><p class="jr-symptom">${esc(c.symptom)}</p>
    ${c.photos.length?'<div class="jr-photo-list">'+c.photos.map((p,i)=>'<button class="jr-enlarge" aria-label="Открыть снимок '+(i+1)+'" data-show="'+i+'"><img src="'+localURL(p)+'" alt="Снимок '+(i+1)+'"><small>'+(phaseLabels[c.work?.phase[i]]||'')+'</small></button>').join('')+'</div>':''}
    <dl>${steps.filter(([k])=>c[k]).map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(c[k])+'</dd>').join('')}</dl>
    ${displayWork(c).length?'<dl>'+displayWork(c).map(([label,v])=>'<dt>'+label+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>':''}
    <a class="text-link" href="#shift/unit-${c.id}">История этой машины →</a>
    <div class="jr-toolbar"><button class="text-link" id="jr-txt">Скачать текст</button><button class="text-link" id="jr-delete">Удалить запись</button></div>
   </section>
   <aside>
    <section class="panel jr-reflect"><span class="eyebrow">После смены</span><h3>${heading}</h3>
     <p>${haveEvidence?'Представьте, что завтра у другой машины похожая жалоба. Как проверить свою версию?':'Запишите, что подсказал мастер, что это доказало и какую версию вы исключили.'}</p>
     <div class="jr-toolbar">${haveEvidence?'<button class="btn primary" id="jr-practice">Вспомнить решение</button>':'<a class="btn primary" href="#journal/why-'+c.id+'">Дополнить разбор</a>'}
      <button class="btn" id="jr-card">В карточки</button>
      <button class="btn" id="jr-english">Объяснить на английском</button></div>
    </section>
    <section class="panel jr-more"><h3>Разбор симптома</h3>
     ${suggested.map(g=>'<a class="jr-mini" href="#guide/'+g.id+'">'+esc(g.title)+' →</a>').join('')}
     <button class="text-link" id="jr-search">Искать в мастерской →</button>
    </section>
    ${similar.length?'<section class="panel jr-more"><h3>Похожие записи</h3>'+similar.map(shortLink).join('')+'</section>':''}
   </aside></div>`;
 root.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>imageViewer(c.photos[+b.dataset.show],+b.dataset.show));
 $('#jr-txt').onclick=()=>download('mechanic-case-'+c.date+'.txt',format(c));
 $('#jr-search').onclick=()=>openWorkshopSearch(c.symptom);
 $('#jr-delete').onclick=()=>confirmation('Удалить запись и снимки?',c.machine+' · '+snippet(c.symptom,130)+'. Вернуть их можно только из ранее сделанной копии.','Удалить',async()=>{
  await db.remove(c.id);
  if(draft?.id===c.id)await db.clearDraft(c.id,draft.updated);
  route('journal');
 });
 function remember(){
  const key=steps.filter(([k])=>c[k]&&k!=='conditions').map(([k,l])=>l+' — '+snippet(c[k],340)).join('\n');
  Memo.open({context:'Бортовой журнал · '+snippet(c.machine,58),source:link(c.id),
   question:snippet(c.symptom,500)+' Какие факты укажут на причину? Как проверить результат?',
   answer:key,example:'Моя запись от '+dateTextFull(c.date)+'. Для другой машины нужны её документы и собственная проверка.'});
 }
 $('#jr-card').onclick=remember;
 $('#jr-english').onclick=()=>ShiftEnglish.open(c);
 if($('#jr-practice'))$('#jr-practice').onclick=()=>{
   const photo=c.photos.findIndex((_,i)=>c.work?.phase?.[i]==='before');
   const cue=photo>=0?'<img class="jr-cue" alt="До ремонта" src="'+localURL(c.photos[photo])+'">':'';
   const pane=modal('Вспомните решение',cue+'<h3>'+esc(c.symptom)+'</h3><p>'+esc(c.conditions)+'</p><label class="jr-input">Что проверили и почему? Как подтвердили результат?<textarea rows="4" placeholder="Ответьте по памяти"></textarea></label><button class="btn primary" data-reveal>Сверить с записью</button><div data-ref></div>');
   pane.querySelector('[data-reveal]').onclick=e=>{
    e.target.hidden=true;
    pane.querySelector('[data-ref]').innerHTML='<dl class="jr-reference">'+steps.slice(1).filter(([k])=>c[k]).map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(c[k])+'</dd>').join('')+'</dl><p>Сравните свою версию с записью. При сомнении проверьте вывод у мастера.</p><button class="btn light" data-remember>Сделать учебную карточку</button>';
    pane.querySelector('[data-remember]').onclick=remember;
    if(c.status==='done')ShiftCoach.grade(pane.querySelector('[data-ref]'),c);
   };
 };
}
async function render(root,detail=''){
 root.innerHTML='<div class="panel" role="status">Открываю журнал на этом устройстве…</div>';
 try{
  await pendingSave;
  const [entries,draft]=await Promise.all([db.list(),db.getDraft()]);
  if(!root.isConnected)return;
  if(['','today','done','todo'].includes(detail))return listing(root,entries,draft,detail);
  if(detail==='backup')return transfer(root,entries,draft);
  const id=detail.replace(/^(edit|why|recall)-/,'');
  const selected=entries.find(x=>x.id===id);
  const unit=detail.startsWith('unit-')&&entries.find(x=>x.id===detail.slice(5));
  const isNew=detail==='new'||detail.startsWith('from-')||unit;
  const writing=isNew||detail==='draft'||(selected&&/^(edit|why)-/.test(detail));
  if(writing){
   if(draft&&detail!=='draft'&&draft.id!==selected?.id){
    root.innerHTML=back+'<div class="panel jr-transfer"><h2>Остался черновик</h2><p>'+esc(draft.machine)+' · '+esc(snippet(draft.symptom,150))+'</p><p>Сначала сохраните черновик или уберите его.</p><div class="flow-btns"><a class="btn primary" href="#journal/draft">Продолжить черновик</a><button class="btn" id="jr-replace">Убрать и начать другую запись</button></div></div>';
    root.querySelector('#jr-replace').onclick=()=>confirmation('Убрать черновик?','Несохранённые изменения будут удалены.','Убрать',async()=>{await db.clearDraft(draft.id,draft.updated);route('journal',detail)});
    return;
   }
   const entry=draft||selected||fresh(fieldGuide.find(x=>'from-'+x.id===detail));
   if(unit&&!draft)entry.machine=unit.machine;
   edit(root,entry,entries,!!draft);
   if(detail.startsWith('why-')){
    const more=root.querySelector('#jr-why');more.open=true;
    more.scrollIntoView({block:'start'});
   }
   return;
  }
  if(selected){
   details(root,selected,entries,draft);
   if(detail.startsWith('recall-'))root.querySelector('#jr-practice')?.click();
  }
  else root.innerHTML=back+'<section class="panel jr-transfer"><h2>Случай не найден</h2><p>Проверьте, на этом ли устройстве велась запись, или <a href="#journal/backup">импортируйте свою копию журнала</a>.</p></section>';
 }catch(e){
  root.innerHTML='<section class="panel jr-warning" role="alert"><h3>Не удалось открыть журнал</h3><p>'+esc(problem(e))+'</p><p>Разрешите браузеру хранить данные на устройстве и выйдите из приватного режима. Учебник и поиск по симптомам можно использовать отдельно.</p><div class="jr-toolbar"><button class="btn" data-go="journal">Повторить</button><a href="#guide">К подсказкам</a></div></section>';
 }
}
window.Journal={render,release,today,shortLink};
})();
