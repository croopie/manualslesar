(() => {
'use strict';
const {esc,icon}=Lab;
const topics=['Гидравлика','Двигатель','КПП','Механика'];
const safety='Перед осмотром обеспечьте безопасное состояние машины по инструкции изготовителя. Не работайте под поднятым оборудованием. Не ищите утечки рукой. Давление и накопленная энергия могут сохраняться после остановки.';
function list(root,query=''){
 root.innerHTML=`<section class="panel fg-search">
  <div class="jr-between"><h2>Что заметили?</h2><a href="field-guide.pdf" class="text-link" download>${icon('download',16)} Памятка PDF</a></div>
  <input id="fg-query" type="search" autocomplete="off" maxlength="160" placeholder="Например, на горячую не тянет" aria-label="Поиск по симптомам">
  <div class="tabs">${['Все',...topics].map((v,i)=>'<button class="'+(i?'':'active')+'" aria-pressed="'+!i+'" data-topic="'+i+'">'+v+'</button>').join('')}</div>
  <span class="fine muted" id="fg-count" aria-live="polite"></span>
 </section>
 <div id="fg-warn" hidden class="jr-warning" role="status"></div>
 <div id="fg-cards"></div>
 <p class="fine muted">${safety}</p>`;
 const input=root.querySelector('#fg-query'),cards=root.querySelector('#fg-cards');
 let topic='';
 function refresh(){
  const q=input.value.trim();
  const danger=root.querySelector('#fg-warn'),hint=findTerms.clarify(q);
  danger.hidden=!hint?.warning;danger.textContent=hint?.warning||'';
  const hits=findTerms.symptoms(fieldGuide.filter(g=>!topic||g.group===topic),q);
  root.querySelector('#fg-count').textContent='Подсказок — '+hits.length+'. Выберите симптом и уточните условия.';
  cards.innerHTML=hits.map(g=>`<a class="panel fg-link" href="#guide/${g.id}"><div><span class="eyebrow">${esc(g.group)}</span><h3>${esc(g.title)}</h3><p>${esc(g.ask)}</p></div>${icon('next',19)}</a>`).join('')||
   '<section class="panel"><h3>Точного совпадения нет</h3><p>Попробуйте назвать узел и один признак, например «насос шумит».</p><button class="text-link">Искать в журнале и учебнике →</button></section>';
  const button=cards.querySelector('button');
  if(button)button.onclick=()=>openWorkshopSearch(q);
 }
 input.value=query;
 root.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{
  topic=topics[+b.dataset.topic-1]||'';
  root.querySelectorAll('[data-topic]').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});
  refresh();
 });
 input.oninput=refresh;refresh();
}
window.renderGuide=(root,id='')=>{
 const item=fieldGuide.find(g=>g.id===id);
 if(!item)return list(root);
 const g=item,lesson=lessons.find(l=>l.id===g.lesson);
 const header=document.querySelector('#heading');
 header.innerHTML='<div class="eyebrow">'+esc(g.group)+'</div><h1>'+esc(g.title)+'</h1><p lang="en">'+esc(g.en)+'</p>';
 root.innerHTML=`<div class="jr-between"><a class="text-link" href="#guide">${icon('back',16)} Все симптомы</a><a class="btn primary" href="#journal/from-${g.id}">＋ В журнал</a></div>
 <div class="jr-columns">
 <section class="panel fg-detail"><div class="jr-warning"><b>Безопасность</b><p>${esc(g.stop)}</p></div>
 <p class="eyebrow">Сначала уточните</p><h2>${esc(g.ask)}</h2>
 <p class="muted fine">Откройте похожее наблюдение. Это версии для проверки.</p>
 ${g.branches.map((b,i)=>`<details class="fg-case">
  <summary>${esc(b.fact)}</summary>
  <div><strong>Почему это важно</strong><p>${esc(b.why)}</p></div>
  <div><strong>Следующий шаг</strong><p>${esc(b.next)}</p></div>
  <button class="text-link" data-remember="${i}">${icon('bookmark',16)} В карточки</button>
 </details>`).join('')}
 <section class="fg-verify"><strong>Как проверить результат</strong><p>${esc(g.verify)}</p></section>
 <details class="fg-rule"><summary>Перед осмотром</summary><p>${safety}</p><p>Нормы, инструмент и операции зависят от модели. Работы с давлением и нагрузкой выполняет подготовленный специалист.</p></details>
 </section>
 <aside>
 <div class="panel jr-more"><h3>Если помогает коллега</h3>
 <p>Спросите «Какой признак это показал? Как вы исключили другую причину?»</p>
 <p>Попробуйте повторить ответ своими словами и запишите, что подтвердило решение.</p>
 <a class="text-link" href="#journal/from-${g.id}">Записать разбор →</a></div>
 ${lesson?'<div class="panel jr-more"><span class="eyebrow">Простыми словами</span><p>'+esc(lesson.simple)+'</p><a class="text-link" href="#course/'+lesson.id+'">'+esc(lesson.title)+' →</a></div>':''}
 <div id="fg-related"></div>
 </aside></div>`;
 root.querySelectorAll('[data-remember]').forEach(btn=>btn.onclick=()=>{
  const b=g.branches[+btn.dataset.remember];
  Memo.open({question:g.title+'. '+b.fact+'. Что это может означать и как проверить версию?',answer:b.why+' '+b.next+' Контроль — '+g.verify,context:g.group+' · на смене',source:'#guide/'+g.id});
 });
 JournalDB.list().then(entries=>{
  if(!root.isConnected)return;
  const related=findTerms.records(entries,g.title).slice(0,3);
  if(related.length)root.querySelector('#fg-related').innerHTML='<section class="panel jr-more"><h3>Из вашего журнала</h3>'+related.map(Journal.shortLink).join('')+'</section>';
 }).catch(()=>{});
};
})();
