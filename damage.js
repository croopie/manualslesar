(() => {
'use strict';
const {esc,icon,shuffle,modal,get,set,route,day}=Lab;
const items=window.damageAtlas;
const byId=id=>items.find(c=>c.id===id);
const topics={motor:'Двигатель и жидкости',mech:'Механизмы',road:'Ходовая и тормоза'};
const group=c=>c.id.split('-')[0];
const empty={seen:[],results:{}};
const positive=v=>Number.isSafeInteger(v)&&v>=0;
const map=v=>v&&typeof v==='object'&&!Array.isArray(v);
function valid(v){
 return !!(map(v)&&Array.isArray(v.seen)&&v.seen.every(byId)&&new Set(v.seen).size===v.seen.length&&map(v.results)&&
  Object.entries(v.results).every(([id,r])=>byId(id)&&map(r)&&positive(r.tries)&&r.tries>0&&positive(r.wins)&&r.wins<=r.tries&&
    positive(r.due)&&r.due<8640000000000000&&positive(r.streak)&&r.streak<=r.wins&&['sign','check','both','ok'].includes(r.last)&&
    (r.last==='ok')===(r.streak>0)));
}
function state(){const s=get('damage',empty);return valid(s)?s:structuredClone(empty)}
function summary(s=state()){
 const scores=Object.values(s.results);
 return {passed:scores.filter(t=>t.last==='ok').length,due:scores.filter(t=>t.due<=Date.now()).length,
   missed:scores.filter(t=>t.last!=='ok').length};
}
function grade(c,sign,check){
 const s=state(),old=s.results[c.id]||{tries:0,wins:0,streak:0};
 const now=Date.now(),right=sign&&check;
 // Повтор уже решённой задачи до срока не удлиняет интервал.
 const early=right&&old.last==='ok'&&old.due>now;
 const streak=early?old.streak:right?old.streak+1:0;
 const delay=right?[1,3,7,14,30][Math.min(streak-1,4)]*day:600000;
 s.results[c.id]={tries:old.tries+1,wins:old.wins+(right?1:0),streak,
  due:early?old.due:now+delay,last:right?'ok':sign?'check':check?'sign':'both'};
 set('damage',s);
}
const label=({last})=>({sign:'Повторите признак',check:'Повторите проверку',both:'Разберите оба шага',ok:'Оба шага верны'})[last];
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
function credit(c){
 const url=esc(c.source);
 const licence=c.licenseUrl?`<a target="_blank" rel="noopener noreferrer" href="${esc(c.licenseUrl)}">${esc(c.license)}</a>`:esc(c.license);
 return `<figcaption class="dm-credit">Фото · ${esc(c.author)} · ${licence} · <a target="_blank" rel="noopener noreferrer" href="${url}">Оригинал на Wikimedia Commons</a></figcaption>`;
}
function marker(c){
 const [x,y,w,h]=c.area;
 return `<span class="dm-bound" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-hidden="true"></span>`;
}
function picture(c,annotated){
 return `<figure><div class="dm-image"><div class="dm-frame">
  <img src="${c.src}" alt="${esc(c.ru)}">${annotated?marker(c):''}</div></div>
  <div class="dm-tools"><button type="button" data-dm-zoom class="text-link">${icon('search',16)} Увеличить</button>
  ${annotated?'<button class="text-link" type="button" data-dm-toggle>Скрыть рамку</button>':''}</div>
  ${annotated?credit(c):'<figcaption class="dm-credit">Источник откроется при разборе ответа.</figcaption>'}</figure>`;
}
function zoomButtons(box,c){
 box.querySelector('[data-dm-zoom]').onclick=()=>{
  const pane=modal(c.ru,`<div class="dm-tools"><button class="btn" data-minus aria-label="Уменьшить">−</button><output aria-live="polite">150 %</output><button class="btn" data-plus aria-label="Увеличить">+</button><button class="text-link" data-fit>Целиком</button></div><div class="dm-scroll" tabindex="0"><img width="100%" style="width:150%" src="${c.src}" alt="${esc(c.ru)}"></div><p class="fine muted">Прокручивайте фото, чтобы рассмотреть края.</p>`);
  let mag=150;
  const sc=pane.querySelector('.dm-scroll');
  const change=v=>{
    const x=(sc.scrollLeft+sc.clientWidth/2)/sc.scrollWidth,y=(sc.scrollTop+sc.clientHeight/2)/sc.scrollHeight;
    mag=Math.min(400,Math.max(100,v));
    sc.querySelector('img').style.width=mag+'%';
    sc.scrollLeft=x*sc.scrollWidth-sc.clientWidth/2;sc.scrollTop=y*sc.scrollHeight-sc.clientHeight/2;
    pane.querySelector('output').textContent=mag+' %';
    pane.querySelector('[data-minus]').disabled=mag===100;
    pane.querySelector('[data-plus]').disabled=mag===400;
   };
  pane.querySelector('[data-minus]').onclick=()=>change(mag-50);
  pane.querySelector('[data-plus]').onclick=()=>change(mag+50);
  pane.querySelector('[data-fit]').onclick=()=>change(100);
 };
 const toggle=box.querySelector('[data-dm-toggle]');
 if(toggle)toggle.onclick=()=>{
   const bound=box.querySelector('.dm-bound');
   bound.hidden=!bound.hidden;toggle.textContent=bound.hidden?'Показать рамку':'Скрыть рамку';
 };
}
function gallery(root,filter='all',q=''){
 const s=state(),st=summary(s);
 root.innerHTML=`<section class="dm-intro panel">
 <div><div class="eyebrow">${items.length} фотографий · два вопроса на снимок</div><h2>Что видно и как это проверить?</h2>
 <p>Рассмотрите деталь. Найдите след повреждения и решите, какие данные нужны мастеру. Увеличить снимок можно на любом шаге.</p>
 <div class="flow-btns"><button class="btn primary" id="dm-start">Проверка · 5 фото ${icon('next',16)}</button>
 ${st.missed?'<button class="btn" id="dm-repeat">Разобрать ошибки · '+st.missed+'</button>':''}
 <button class="text-link" id="dm-print">${icon('book',16)} Печать атласа</button></div></div>
 <div class="dm-count"><span>Решено без подсказки</span><b>${st.passed} <small>из ${items.length}</small></b><progress max="${items.length}" value="${st.passed}"></progress>
 <span>Просмотрено · ${s.seen.length} &nbsp; К повторению · ${st.due}</span></div></section>
 <div class="dm-filter"><input type="search" id="dm-query" aria-label="Поиск по фотографиям" placeholder="Деталь, дефект или термин EN" maxlength="120">
 <div class="tabs">${Object.entries({all:'Все',...topics,due:'Пора повторить'}).map(([key,name])=>'<button data-dm-group="'+key+'">'+name+'</button>').join('')}</div></div>
 <div class="dm-cards"></div>`;
 const query=root.querySelector('#dm-query'),dest=root.querySelector('.dm-cards');
 query.value=q;
 function refresh(){
  const words=norm(query.value).split(' ').filter(Boolean);
  const hits=items.filter(c=>{
   if(filter==='due'?!(s.results[c.id]?.due<=Date.now()):filter!=='all'&&filter!==group(c))return false;
   const text=norm([c.ru,c.en,c.defect,c.term,c.see,c.function].join(' '));
   return words.every(w=>text.includes(w)||(w.length>=5&&text.includes(w.slice(0,-2))));
  });
  root.querySelectorAll('[data-dm-group]').forEach(b=>{b.classList.toggle('active',b.dataset.dmGroup===filter);b.setAttribute('aria-pressed',String(b.dataset.dmGroup===filter))});
  dest.innerHTML=hits.map(c=>{
   const score=s.results[c.id];
   return `<article class="dm-tile panel">
    <a class="dm-open" href="#damage/${c.id}"><img loading="lazy" src="${c.src}" alt=""><span class="dm-meta">${esc(c.en)}</span><h3>${esc(c.ru)}</h3><p>${esc(c.defect)}</p></a>
    <footer>${score?'<span class="dm-tag '+(score.last==='ok'?'dm-ok':'')+'">'+label(score)+'</span>':'<span class="fine muted">'+(s.seen.includes(c.id)?'Просмотрено':'Новый снимок')+'</span>'}
     <button class="text-link" data-try="${c.id}">Разобрать ${icon('next',16)}</button></footer></article>`;
  }).join('')||`<div class="panel"><h3>${filter==='due'&&!words.length?'Повторение пока не требуется':'Снимков по этому запросу нет'}</h3><button class="text-link" data-clear>Показать всё</button></div>`;
  if(!hits.length)dest.querySelector('[data-clear]').onclick=()=>{filter='all';query.value='';refresh()};
  dest.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>route('damage',b.dataset.try));
 }
 query.oninput=refresh;
 root.querySelectorAll('[data-dm-group]').forEach(b=>b.onclick=()=>{filter=b.dataset.dmGroup;refresh()});
 root.querySelector('#dm-start').onclick=()=>route('damage','test');
 const repeat=root.querySelector('#dm-repeat');
 if(repeat)repeat.onclick=()=>route('damage','repeat');
 root.querySelector('#dm-print').onclick=printAtlas;
 refresh();
}
const back=`<a class="text-link" href="#damage">${icon('back',16)} Все фотографии</a>`;
function explanation(c){
 return `<div class="dm-explain">
 <div><span class="eyebrow">${esc(c.en)}</span><h2>${esc(c.ru)}</h2><p>${esc(c.function)}</p></div>
 <section><h3>${esc(c.defect)}</h3><span class="dm-term" lang="en">${esc(c.term)}</span><p>${esc(c.see)}</p></section>
 <section><h3>Почему так бывает</h3><p>${esc(c.why)}</p></section>
 <section class="dm-stop"><h3>Что делать дальше</h3><p>${esc(c.check)}</p></section>
 </div>`;
}
function lesson(root,c){
 const s=state();if(!s.seen.includes(c.id)){s.seen.push(c.id);set('damage',s)}
 const next=items[(items.indexOf(c)+1)%items.length];
 const g=fieldGuide.find(g=>g.id===c.guide);
 root.innerHTML=`<div class="dm-tools">${back}<a class="btn" href="#damage/${next.id}">Дальше ${icon('next',16)}</a></div>
  <section class="dm-grid"><div class="panel dm-photo">${picture(c,true)}
  <div class="dm-actions"><button id="dm-card" class="btn">${icon('bookmark',16)} В карточки</button><button class="btn primary" id="dm-try">Потренироваться</button></div>
  <p class="muted fine">Сразу после разбора можно закрепить ответ. Для зачёта откройте отдельную проверку в атласе.</p></div>
  <div class="panel">${explanation(c)}
   <div class="dm-actions"><button class="text-link" id="dm-search">${icon('search',16)} Искать узел</button>
   ${g?'<a class="text-link" href="#guide/'+g.id+'">'+esc(g.title)+' →</a>':''}</div>
   <div class="dm-actions"><a class="btn" href="#journal/new">＋ Мой случай</a><a href="#shift/repairs" class="text-link">Разбор работы →</a></div>
  </div></section>`;
 zoomButtons(root,c);
 root.querySelector('#dm-card').onclick=()=>Memo.open({question:c.ru+' · по каким следам распознать повреждение и что проверить?',answer:c.defect+'. '+c.see+' '+c.check,context:'Дефектовка · '+c.en,example:c.term,source:'#damage/'+c.id});
 root.querySelector('#dm-try').onclick=()=>quiz(root,'practice',c);
 root.querySelector('#dm-search').onclick=()=>openWorkshopSearch(c.lookup||c.ru);
}

function quiz(root,mode,one){
 const s=state(),last=c=>s.results[c.id],now=Date.now();
 // Due cases first. Inside each priority band show less familiar pictures first.
 const priority=c=>last(c)?.due<=now?0:!last(c)?1:2;
 const list=one?[one]:shuffle(items).filter(c=>mode==='review'?last(c)?.due<=now:mode!=='repeat'||(last(c)&&last(c).last!=='ok'))
  .sort((a,b)=>priority(a)-priority(b)||(last(a)?.tries||0)-(last(b)?.tries||0)).slice(0,5);
 if(!list.length)return gallery(root);
 let i=0,answers=[],mark;
 const completed=[];
 const top=()=>document.querySelector('#content').scrollIntoView({block:'start'});
 function step(){
  const c=list[i],idx=answers.length;
  if(idx===2)return feedback();
  const choices=shuffle(idx===0?[c.defect,...c.other]:c.tests);
  root.innerHTML=`<div class="dm-tools">${back}<b>${one?'Тренировка':'Снимок '+(i+1)+' из '+list.length}</b></div>
    <div class="dm-grid"><section class="panel dm-photo">${picture(c,false)}
    <p class="fine muted" id="dm-note">При желании коснитесь подозрительного места. Метка служит для самопроверки.</p></section>
    <section class="panel dm-task"><div class="eyebrow">${esc(c.ru)} · ${idx+1} / 2</div>
    <h2>${idx?esc(c.question):'Какой признак виден на фото?'}</h2>
    <div class="dm-options">${choices.map((option,k)=>`<button data-option="${k}"><span>${k+1}</span>${esc(option)}</button>`).join('')}</div>
    <button class="text-link" data-unsure>Затрудняюсь</button>
    <p class="fine muted">${one?'Ответы в тренировке не меняют прогресс.':'Сначала наблюдение, потом проверка. Разбор появится после обоих ответов.'}</p></section></div>`;
  zoomButtons(root,c);
  const frame=root.querySelector('.dm-frame');
  const showMark=()=>{
    frame.querySelector('.dm-pin')?.remove();
    if(mark)frame.insertAdjacentHTML('beforeend',mark);
  };
  showMark();frame.classList.add('dm-point');
  frame.onclick=e=>{
   const rect=frame.getBoundingClientRect();
   mark=`<span class="dm-pin" style="left:${(e.clientX-rect.left)*100/rect.width}%;top:${(e.clientY-rect.top)*100/rect.height}%"></span>`;
   showMark();
  };
  root.querySelectorAll('[data-option],[data-unsure]').forEach(b=>b.onclick=()=>{
    if(!b.isConnected)return;
    answers.push(choices[+b.dataset.option]||'');
    step();
  });
  top();
 }
 function feedback(){
   const c=list[i],sign=answers[0]===c.defect,check=answers[1]===c.tests[0];
   if(!one)grade(c,sign,check);
   completed.push({c,sign,check});
   const why=c.reasons[c.tests.indexOf(answers[1])-1];
   const row=(ok,title,value,correct,reason)=>`<div class="dm-verdict ${ok?'right':''}"><strong>${title} · ${ok?'верно':'повторите'}</strong>
     ${ok?'':'<p>Ваш ответ — '+esc(value||'Затрудняюсь')+'</p>'}${reason?'<p class="dm-reason">'+esc(reason)+'</p>':''}<p>${ok?'':'<strong>Верный ответ</strong> · '}${esc(correct)}</p></div>`;
   root.innerHTML=`<div class="dm-tools">${back}<button class="btn primary" data-dm-next>${one?'Вернуться к снимку':i+1<list.length?'Следующее фото':'Подвести итог'} ${icon('next',16)}</button></div>
    <div class="dm-grid"><div class="panel dm-photo">${picture(c,true)}${mark?'<p class="fine">Точка — ваша метка. Рамка — пример участка для осмотра.</p>':''}</div>
    <div class="panel dm-explain"><h2>${esc(c.ru)} · ${esc(c.en)}</h2>
     ${row(sign,'Признак',answers[0],c.defect+' · '+c.term)}<p>${esc(c.see)}</p><p>${esc(c.why)}</p>
     ${row(check,'Проверка',answers[1],c.tests[0],why)}<p>${esc(c.check)}</p>
     <button class="btn" data-dm-next>${one?'К разбору':i+1<list.length?'Дальше':'Мой результат'}</button>
    </div></div>`;
   if(mark)root.querySelector('.dm-frame').insertAdjacentHTML('beforeend',mark);
   zoomButtons(root,c);
   root.querySelectorAll('[data-dm-next]').forEach(b=>b.onclick=()=>{
     if(one){lesson(root,c);top();return}
     i++;answers=[];mark='';
     if(i<list.length)return step();
     const count=completed.filter(x=>x.sign&&x.check).length;
     root.innerHTML=`<section class="panel dm-results"><div class="eyebrow">Дефектовка по фото</div><h2>Оба шага верны · ${count} из ${list.length}</h2>
       <p>Распознано признаков — ${completed.filter(x=>x.sign).length}. Правильно выбрано проверок — ${completed.filter(x=>x.check).length}.</p>
       ${completed.map(({c,sign,check})=>`<a class="dm-result" href="#damage/${c.id}"><b>${esc(c.ru)}</b><span>${sign&&check?'Верно':sign?'Повторите проверку':check?'Повторите признак':'Повторите оба шага'} →</span></a>`).join('')}
       <p class="fine muted">${count<list.length?'К ошибкам можно вернуться через 10 минут. ':''}Правильные ответы повторяются через 1, 3, 7, 14 и 30 дней.</p>
       <div class="flow-btns">${back}<button class="btn primary" data-again>Ещё 5 фото</button></div></section>`;
     root.querySelector('[data-again]').onclick=()=>quiz(root,'test');
     top();
   });
   top();
 }
 step();
}
function sheet(c,i){
 return `<article class="dm-sheet">
 <header><strong>механик.лаб</strong><span>ДЕФЕКТОВКА ПО ФОТО  /  ${String(i+1).padStart(2,'0')}</span></header>
 <h1>${esc(c.ru)}</h1><div class="dm-print-en">${esc(c.en)} · ${esc(c.term)}</div>
 <div class="dm-print-image"><div class="dm-frame"><img src="${c.src}" alt="${esc(c.ru)}">${marker(c)}</div></div>
 <h2>${esc(c.defect)}</h2><p>${esc(c.see)}</p>
 <h2>Зачем нужна эта деталь</h2><p>${esc(c.function)}</p>
 <h2>Возможные причины</h2><p>${esc(c.why)}</p>
 <section class="dm-stop"><h2>Как проверить</h2><p>${esc(c.check)}</p></section>
 <footer>${credit(c)}<small>Учебный пример. Для решения по машине нужны документация и допуск.</small></footer>
 </article>`;
}
async function preparePrint(){
 const album=document.createElement('div');
 album.id='dm-album';
 album.innerHTML=items.map(sheet).join('');
 document.querySelector('#dm-album')?.remove();document.body.append(album);
 await Promise.all([...album.querySelectorAll('img')].map(img=>img.decode()));
 return album;
}
async function printAtlas(){
 const album=await preparePrint();
 window.addEventListener('afterprint',()=>album.remove(),{once:true});
 window.print();
}
function render(root,detail=''){
 root.classList.add('dm-root');
 if(byId(detail))return lesson(root,byId(detail));
 if(['test','repeat','review'].includes(detail))return quiz(root,detail);
 gallery(root,detail==='due'?'due':'all');
}
window.Damage={render,valid,summary,preparePrint};
})();
