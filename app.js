(() => {
'use strict';
const {esc,icon,modal,route,get}=Lab;
const pages={
 dashboard:['Моя мастерская','home','С чего начнём сегодня?','Учимся понимать грузовики и строительную технику шаг за шагом.'],
 course:['Маршрут обучения','book','Маршрут обучения','От первого дня в мастерской до поиска неисправностей. Открывайте темы по порядку или выбирайте нужную систему.'],
 garage:['Гараж','garage','Гараж','Посмотрите, где установлены узлы и как они связаны. Попробуйте найти деталь на машине.'],
 atlas:['Атлас деталей','atlas','Атлас деталей','Рассмотрите форму, найдите узел на машине и потренируйтесь узнавать его без подписи.'],
 english:['Английский A1','lang','Английский в мастерской','Учимся понимать просьбы, называть детали и объяснять, что случилось.'],
 a2:['Шаг к A2','lang','Шаг к A2','Собирайте фразы, выбирайте время и связывайте события в рассказ о работе.'],
 math:['Математика с нуля','math','Математика с нуля','Считайте с рисунком и калькулятором. Сначала разберитесь в смысле числа, затем проверьте ответ.'],
 workshop:['Диагностика','wrench','Диагностическая мастерская','Примите заявку, сравните показания с документацией и подтвердите причину.'],
 hydraulics:['Гидролаборатория','drop','Гидролаборатория','Узнайте, от чего зависят скорость и усилие гидроцилиндра. Все опыты проходят на виртуальном стенде.'],
 library:['Мануал и книги','library','Мануал и книги','Короткие фрагменты книг, схемы узлов и задания по документации.'],
 memo:['Мои карточки','bookmark','Мои карточки','Вспомните, объясните своими словами и проверьте себя. Возвращайтесь к сложным вопросам с перерывами.'],
 progress:['Мой прогресс','progress','Мой прогресс','Здесь отдельно видны учебные результаты и наблюдения за работой с наставником.']
};
const $=s=>document.querySelector(s);
const links=Object.entries(pages).map(([key,[name,ic]])=>(key==='memo'?'<div class="rail-rule"></div>':'')+'<a class="nav-link" data-key="'+key+'" href="#'+key+'">'+icon(ic,19)+name+'</a>').join('');
$('#aside').innerHTML='<button class="logo" data-go="dashboard"><span class="logo-mark">'+icon('wrench',24)+'</span><span>механик<b>.</b>лаб</span></button><div class="nav-label">Обучение</div><nav>'+links+'</nav><div class="side-foot"><div class="side-note"><strong>'+icon('download',16)+' Копия на ПК</strong><p>Сохраняйте результаты, чтобы перенести их в новую версию.</p><a href="#progress/backup">Управлять копиями ↗</a></div><div class="version">Учебная мастерская · 3.1</div></div>';
const menu=show=>{$('#aside').classList.toggle('open',show);$('#shade').hidden=!show;$('#burger')?.setAttribute('aria-expanded',String(show))};
$('#shade').onclick=()=>menu(false);
document.addEventListener('click',e=>{const btn=e.target.closest('[data-go]');if(btn)route(btn.dataset.go,btn.dataset.detail||'');if(e.target.closest('#aside a,.logo'))menu(false)});
let active='';
function search(){
 const body=modal('Поиск в мастерской','<input class="search-box" type="search" placeholder="Например, РВД, КПП или не заводится" aria-label="Что найти"><div class="search-items"></div>');
 const items=[
 ...lessons.map(l=>[l.title,l.group,'course',l.id,'book',null,l.simple+' '+l.theory]),
 ...atlasItems.map(p=>[p.ru,p.en+' · Атлас','atlas',p.id,'atlas']),
 ...extraPhotos.map((p,i)=>[p.title,p.en+' · Фото','atlas','study-'+i,'atlas']),
 ...handbook.map(p=>[p.ru,p.en+' · Справочник','library',p.en,'library',null,p.description]),
 ...vocabulary.map(v=>[v.en,v.ru+' · Английский','english','dictionary','lang',v]),
 ...diagnosticCases.map(c=>[c.title,c.area,'workshop',c.id,'wrench',null,c.variants.map(v=>v.complaint).join(' ')]),
 ...(window.a2Print||[]).map(t=>[t.title,'Шаг к A2','a2',t.id,'lang',null,t.rule]),
 ...(window.garagePrint||[]).map(t=>[t.title,'Гараж','garage',t.id,'garage',null,t.parts.map(p=>p.ru+' '+p.en).join(' ')]),
 ...mathTopics.map(m=>[m.title,m.group,'math',m.id,'math'])
 ];
 const input=body.querySelector('input'),list=body.querySelector('.search-items');
 function filter(){
  const q=input.value.trim().toLowerCase().replace(/ё/g,'е');
  const matches=findTerms.find(items,q);
  list.innerHTML=matches.map(([name,desc,,,ic],i)=>'<button data-hit="'+i+'">'+icon(ic,18)+'<span>'+esc(name)+'<small>'+esc(desc)+'</small></span>'+icon('next',16)+'</button>').join('')||'<p class="muted">Совпадений нет. Попробуйте часть названия по-русски или по-английски.</p>';
  list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const [,,page,detail,,entry]=matches[i];if(entry){body.innerHTML='<div class="learn-box"><strong>'+esc(entry.en)+' — '+esc(entry.ru)+'</strong><p>'+esc(entry.example)+'</p><p>'+esc(entry.translation)+'</p><div class="flow-btns"><button class="btn light" id="remember-word">В карточки</button><button class="btn" id="findagain">Другой запрос</button><button class="btn primary" data-go="english" data-detail="dictionary">Весь словарь</button></div></div>';$('#remember-word').onclick=()=>Memo.open({question:entry.ru+' — как сказать это по-английски?',answer:entry.en+' · '+entry.example+' '+entry.translation,context:'Английский',source:'#english/dictionary'});$('#findagain').onclick=search}else route(page,detail)})
 }
 input.oninput=filter;input.focus();filter()
}
function dashboard(root){
 const reviews=Memo.due().length;
 const mastery=get('lessons',{}), done=lessons.filter(l=>mastery[l.id]?.passed),due=lessons.filter(l=>mastery[l.id]?.due<=Date.now()),next=due[0]||lessons.find(l=>!mastery[l.id]?.passed)||lessons[0];
 const card=(ic,color,h,p,t,go,detail,stat)=>`<button class="panel dash-card" data-go="${go}" data-detail="${detail}"><div><span class="tile ${color}">${icon(ic,23)}</span><span>${stat}</span></div><h3>${h}</h3><p>${p}</p><span class="text-link">${t} ${icon('next',16)}</span></button>`;
 root.innerHTML=`<section class="home-hero"><div class="hero-copy"><div class="eyebrow">${icon('flag',16)} ${due.length?'Пора повторить':'Урок '+String(lessons.indexOf(next)+1).padStart(2,'0')+' из '+lessons.length} · ${esc(next.group)}</div><h2>${done.length||due.length?esc(next.title):'Первый день<br>в мастерской'}</h2><p>${due.length?'Попробуйте ответить на два вопроса по памяти. Объяснения откроются после проверки.':done.length?esc(next.simple):'Научитесь узнавать детали, читать показания приборов и находить причину неисправности. Начнём с безопасного осмотра машины.'}</p><div class="flow-btns"><button class="btn primary" data-go="course" data-detail="${due.length?'review-':''}${next.id}">${due.length?'Повторить урок':done.length?'Продолжить':'Начать обучение'} ${icon('next',18)}</button><a class="text-link" href="#course">Весь маршрут</a></div></div><figure class="hero-pic">${loaderDrawing()}<figcaption><strong>Wheel loader</strong> &nbsp;·&nbsp; Фронтальный погрузчик</figcaption></figure></section>
 <div class="study-strip"><a href="#garage">${icon('garage',17)} В гараж</a><a href="#a2">${icon('lang',17)} Времена и союзы</a><a href="#memo/review" class="${reviews?'due':''}">${icon('bookmark',17)} ${reviews?'Повторить · '+reviews:'Мои карточки'}</a><a href="#workshop/exam">${icon('flag',17)} Самостоятельная диагностика</a></div>
 <div class="dash-title"><h2>Практика на сегодня</h2><a href="#progress">Мой прогресс ${icon('out',16)}</a></div>
 <div class="dash-cards">${card('atlas','orange','Узнать деталь','Сравните поршень и гильзу, разберите форму и назначение узла.','Открыть атлас','atlas','piston',atlasItems.length+' схем')}${card('lang','','Понять мастера','«The engine is hot.» Учитесь сообщать о проблеме и уточнять задание.','К английскому','english','',vocabulary.length+' слов и выражений')}${card('wrench','green','Найти причину','Выберите проверку, получите показания и объясните свой вывод.','Принять заявку','workshop','',diagnosticCases.reduce((n,c)=>n+c.variants.length,0)+' ситуаций')}</div>
 <div class="dash-title"><h2>Разобраться в основах</h2></div><div class="quick-links"><button class="panel" data-go="math"><span class="tile blue">${icon('math')}</span><div><h3>Математика с нуля</h3><p>От счёта предметов до формул и шкал</p></div>${icon('next',17)}</button><button class="panel" data-go="hydraulics"><span class="tile green">${icon('drop')}</span><div><h3>Стенд гидравлики</h3><p>Проверьте, как движется поршень</p></div>${icon('next',17)}</button></div>`;
}
function status(){
 const link=$('[data-key="memo"]'),reviews=Memo.due().length;
 link.querySelector('.note-badge')?.remove();
 if(reviews)link.insertAdjacentHTML('beforeend','<span class="note-badge">'+reviews+'</span>');
 const done=Object.values(get('lessons',{})).filter(v=>v?.passed).length;const box=$('#header-count');if(box)box.textContent=done+' из '+lessons.length+' уроков'}
window.addEventListener('mlprogress',status);
window.renderRoute=()=>{
 if(active==='english'&&window.speechSynthesis)window.speechSynthesis.cancel();
 if(window.stopLabMotion)window.stopLabMotion();
 if($('#overlay').open)$('#overlay').close();
 let [page,detail='']=location.hash.slice(1).split('/');try{detail=decodeURIComponent(detail)}catch{detail=''}
 const aliases={practice:'workshop',glossary:'library',simulator:'hydraulics'};page=aliases[page]||page;if(!Object.hasOwn(pages,page))page='dashboard';
 studyTime.enter(page);
 active=page;const [label,,title,desc]=pages[page];
 document.title=label+' · Механик.лаб';
 document.querySelectorAll('.nav-link').forEach(a=>{a.classList.toggle('active',a.dataset.key===page);if(a.dataset.key===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#header').innerHTML=`<div class="crumb"><button id="burger" class="icon-btn" aria-label="Открыть меню" aria-expanded="false">${icon('menu')}</button><a aria-label="На главную" href="#dashboard">${icon('home',17)}</a><i>/</i><span>${label}</span></div><div class="head-right"><button id="memo-open" title="Создать карточку для повторения" aria-label="Создать карточку для повторения">${icon('bookmark',18)}<span>Запомнить</span></button><button class="search-open" aria-label="Поиск по учебнику">${icon('search',18)}<span>Найти деталь или тему</span><kbd>Ctrl K</kbd></button><button class="user-chip" data-go="progress" aria-label="Мои результаты"><div><strong>Ученик механика</strong><small id="header-count"></small></div><span class="avatar">М</span></button></div>`;
 $('#memo-open').onclick=()=>{
  const selection=String(window.getSelection()).trim().slice(0,2400);
  const l=page==='course'&&lessons.find(item=>item.id===detail);
  if(l&&!selection&&$('#test-lesson'))Memo.lessonCard(l);
  else Memo.open({answer:selection,source:location.hash.startsWith('#memo')?'':location.hash});
 };
 $('#burger').onclick=()=>menu(true);$('.search-open').onclick=search;status();menu(false);
 $('#heading').innerHTML='<h1>'+title+'</h1><p>'+desc+'</p>';
 const root=document.createElement('div');root.id='root';$('#root').replaceWith(root);
 const renders={dashboard,memo:Memo.render,garage:window.renderGarage,a2:window.renderA2,course:renderCourse,atlas:renderAtlas,english:renderEnglish,workshop:renderWorkshop,math:renderMath,hydraulics:renderHydraulics,library:renderLibrary,progress:renderProgress};
 window.scrollTo(0,0);renders[page](root,detail||undefined);
};
window.addEventListener('hashchange',window.renderRoute);
setInterval(()=>{status();if(active==='dashboard'){const a=document.querySelector('.study-strip a[href="#memo/review"]'),n=Memo.due().length;if(a&&n){a.innerHTML=icon('bookmark',17)+' Повторить · '+n;a.classList.add('due')}}},30000);
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}if(e.key==='Escape')menu(false)});
window.renderRoute();
})();
