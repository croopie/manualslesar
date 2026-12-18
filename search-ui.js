(() => {
'use strict';
const sections={
 guide:'Симптом',journal:'Мой журнал',workshop:'Учебная заявка',course:'Урок',library:'Справочник',
 atlas:'Атлас',damage:'Фото',english:'Английский',a2:'Шаг к A2',garage:'Гараж',map:'Узлы',math:'Математика'
};
const groups={
 all:['Всё',()=>true],
 symptoms:['Симптомы',r=>r[2]==='guide'||r[2]==='workshop'],
 journal:['Мои записи',r=>r[2]==='journal'],
 terms:['Справочник',r=>r[2]==='library'||r[2]==='atlas'||r[2]==='damage'],
 map:['Узлы',r=>r[2]==='map'],
 words:['Английский',r=>r[2]==='english'||r[2]==='a2']
};
const suggestions=['Не заводится','Не тянет на горячую','Стрела не поднимается','Течёт масло','Падает давление воздуха','Буксует коробка','РВД','No power'];
let materials;
function lessonsIndex(){
 return materials??=[
  ...diagnosticCases.map(c=>[c.title,c.area,'workshop',c.id,'wrench',null,c.variants.map(v=>v.complaint).join(' ')]),
  ...handbook.map(p=>[p.ru,p.en,'library',p.en,'library',null,[p.description,p.location,p.compare].join(' ')]),
  ...atlasItems.map(p=>[p.ru,p.en,'atlas',p.id,'atlas',null,p.purpose]),
  ...(window.extraPhotos||[]).map((p,i)=>[p.title,p.en+' · Фото','atlas','study-'+i,'atlas']),
  ...lessons.map(l=>[l.title,l.group,'course',l.id,'book',null,l.simple+' '+l.theory]),
  ...vocabulary.map(v=>[v.en,v.ru,'english','dictionary','lang',v]),
  ...(window.a2Print||[]).map(t=>[t.title,'Грамматика','a2',t.id,'lang',null,t.rule]),
  ...(window.garagePrint||[]).map(t=>[t.title,'Обзор машины','garage',t.id,'garage',null,t.parts.map(p=>p.ru+' '+p.en).join(' ')]),
  ...mathTopics.map(m=>[m.title,m.group,'math',m.id,'math'])
 ];
}
window.openWorkshopSearch=function(query='',initialScope='all'){
 const {esc,modal,icon,route}=Lab;
 const body=modal('Поиск в мастерской',`
  <div class="ws-lookup">
    <input class="search-box" type="search" maxlength="160" aria-label="Деталь, симптом или машина" placeholder="РВД, погрузчик, не заводится…" autocomplete="off">
    <div role="group" aria-label="Где искать" class="ws-filters">${Object.entries(groups).map(([key,[label]])=>
      '<button class="btn" data-scope="'+key+'">'+label+' <span></span></button>').join('')}</div>
    <div class="ws-examples">${suggestions.map(s=>'<button data-preset>'+esc(s)+'</button>').join('')}</div>
    <div class="ws-warning" role="alert" hidden></div>
    <div class="ws-refine" hidden></div>
    <div class="ws-status" role="status"></div>
    <div class="search-items"></div>
    <button class="btn ws-more" hidden>Ещё результаты</button>
  </div>`);
 const select=s=>body.querySelector(s), input=select('.search-box'),list=select('.search-items');
 const status=select('.ws-status'),more=select('.ws-more'), filters=[...body.querySelectorAll('[data-scope]')];
 const guides=(window.fieldGuide||[]).map(findTerms.guideRow);
 // Photos may be absent from a reduced offline edition. Read this collection
 // each time the dialog opens, separately from the cached static lessons.
 const photos=(window.damageAtlas||[]).map(p=>[
   [p.ru,p.defect].filter(Boolean).join(' · '),[p.en,p.term].filter(Boolean).join(' · '),
   'damage',p.id,'camera',null,[p.see,p.why,p.check].filter(Boolean).join(' '),
   [p.ru,p.en,p.defect,p.term].filter(Boolean).join('|')
 ]);
 const catalog=[...lessonsIndex(),...photos];
 const advice=select('.ws-refine'),warning=select('.ws-warning');
 let mode=Object.hasOwn(groups,initialScope)?initialScope:'all';
 let journal=[],journalMessage='', hits=[], visible=[],limit=18;
 let previous='',lastPrompt='',choices=[];
 function refine(){
   const key=JSON.stringify([mode,input.value,previous]);
   if(key===lastPrompt)return;
   lastPrompt=key;
   const suggestion=findTerms.clarify(input.value);
   const hint=mode==='all'||mode==='symptoms'?suggestion:null;
   const alert=suggestion?.warning||'';
   if(warning.textContent!==alert)warning.textContent=alert;
   warning.hidden=!alert;
   choices=hint?.choices||[];
   advice.hidden=!hint?.prompt&&!choices.length&&!previous;
   advice.innerHTML=(hint?.prompt?'<p>'+esc(hint.prompt)+'</p>':'')+
     (choices.length?'<div class="ws-options" role="group" aria-label="Уточнить запрос">'+choices.map(([label],i)=>
       '<button class="btn" data-refine="'+i+'">'+esc(label)+'</button>').join('')+'</div>':'')+
     (previous?'<button class="ws-return" data-original>'+icon('back',15)+' Вернуться к «'+esc(previous)+'»</button>':'');
 }
 advice.onclick=e=>{
   const b=e.target.closest('button');
   if(!b)return;
   if(b.hasAttribute('data-original')){input.value=previous;previous=''}
   else {previous=previous||input.value;input.value=choices[+b.dataset.refine][1]}
   filter();input.focus();
 };
 function show(){
   input.placeholder=mode==='map'?'Радиатор самосвала, air filter, 6×4…':'РВД, погрузчик, не заводится…';
   visible=hits.filter(groups[mode][1]);
   for(const b of filters){
     const key=b.dataset.scope;
     b.setAttribute('aria-pressed',String(key===mode));
     b.querySelector('span').textContent=hits.filter(groups[key][1]).length;
   }
   select('.ws-examples').hidden=Boolean(input.value.trim())||mode!=='all';
   refine();
   const n=visible.length,rows=visible.slice(0,limit);
   const info=mode==='journal'?journalMessage:mode==='map'&&n?
     'Добавьте название машины, например «радиатор самосвала». Совпадение по симптому не подтверждает поломку.':
     rows.some(r=>['workshop','guide','journal'].includes(r[2])||r[2]==='map'&&r[8])?
     'Совпадение по описанию не подтверждает причину. Сверьте условия и требования безопасности.':'';
   status.textContent=info||(!n?'Совпадений нет. Попробуйте короткое название или другой раздел.':'');
   list.innerHTML=rows.map(([name,desc,kind,,ic,,,,entry],i)=>{
     const details=kind==='journal'?[entry.date,desc,entry.conditions].filter(Boolean).join(' · '):
       kind==='guide'?[entry.group,desc].filter(Boolean).join(' · '):
       kind==='map'?[desc,entry].filter(Boolean).join(' · '):desc;
     return '<button data-hit="'+i+'" data-section="'+kind+'">'+icon(ic,18)+'<span><strong>'+esc(name||desc||'Запись')+'</strong><small>'+esc(sections[kind])+
       (details?' · '+esc(details):'')+'</small></span>'+icon('next',16)+'</button>';
   }).join('');
   more.hidden=n<=limit;
   more.textContent='Показать ещё · '+Math.min(n,limit)+' из '+n;
 }
 function filter(){
   limit=18;
   const q=input.value.trim();
   hits=findTerms.find([...guides,...journal,...catalog],q,Infinity,window.Orientation);
   show();
 }
 function selectHit(index){
   const row=visible[index];if(!row)return;
   const [,,kind,id,,word]=row;
   if(!word){route(kind==='map'?'garage':kind,id);return}
   body.innerHTML='<div class="learn-box"><strong>'+esc(word.en)+' — '+esc(word.ru)+'</strong><p>'+esc(word.example)+'</p><p>'+esc(word.translation)+'</p><div class="flow-btns"><button class="btn light" id="remember-word">В карточки</button><button class="btn" id="findagain">К результатам</button><button class="btn primary" data-go="english" data-detail="dictionary">Весь словарь</button></div></div>';
   select('#remember-word').onclick=()=>window.Memo.open({question:word.ru+' — как сказать это по-английски?',answer:word.en+' · '+word.example+' '+word.translation,context:'Английский',source:'#english/dictionary'});
   select('#findagain').onclick=()=>window.openWorkshopSearch(input.value);
   select('#remember-word').focus();
 }
 list.onclick=e=>{
   const b=e.target.closest('button[data-hit]');if(b)selectHit(+b.dataset.hit);
 };
 filters.forEach(b=>b.onclick=()=>{mode=b.dataset.scope;limit=18;show()});
 body.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{input.value=b.textContent;filter();input.focus()});
 more.onclick=()=>{const n=limit;limit+=24;show();list.children[n]?.focus()};
 input.oninput=()=>{previous='';filter()};
 input.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='ArrowDown'){e.preventDefault();list.firstElementChild?.focus()}
   if(e.key==='Enter'&&input.value.trim()){e.preventDefault();selectHit(0)}
 };
 list.onkeydown=e=>{
   const b=e.target.closest('button[data-hit]');if(!b)return;
   if(e.key==='ArrowUp'){e.preventDefault();(b.previousElementSibling||input).focus()}
   if(e.key==='ArrowDown'){e.preventDefault();(b.nextElementSibling||(more.hidden?b:more)).focus()}
 };
 input.value=typeof query==='string'?query.slice(0,160):'';
 journalMessage=window.JournalDB?.list?'Загружаем записи с устройства…':'Журнал на этом устройстве недоступен.';
 input.focus();filter();
 if(window.JournalDB?.list)(async()=>{
   try{
     const entries=await window.JournalDB.list();
     journal=entries.map(findTerms.journalRow);
     journalMessage=journal.length?'':'В журнале пока нет записей.';
   }catch{journalMessage='Журнал открыть не удалось. Остальные разделы доступны.'}
   if(!input.isConnected)return;
   const focus=visible[document.activeElement.dataset.hit];
   filter();
   if(focus)list.children[visible.indexOf(focus)]?.focus({preventScroll:true});
 })();
 return body;
};
})();
