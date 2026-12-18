(() => {
'use strict';
const {esc,icon,modal,route,get}=Lab;
const pages={
 career:['Карьера','flag','Карьера механика',''],
 dashboard:['Свободный режим','levels','С чего начнём сегодня?','Учимся понимать грузовики и строительную технику шаг за шагом.'],
 shift:['Моя смена','clock','Моя смена','Быстрый доступ к подсказкам, записям и технике.'],
 journal:['Бортовой журнал','journal','Бортовой журнал','Запишите неисправность, приложите фото и вернитесь к разбору после смены.'],
 guide:['По симптомам','guide','Поиск по симптомам','Короткие подсказки для мастерской. Нормы и порядок работ уточняйте в документации вашей машины.'],
 coach:['Мой план','flag','Мой план','Что повторить, какие ошибки разобрать и как проверить себя.'],
 course:['Маршрут обучения','book','Маршрут обучения','От первого дня в мастерской до поиска неисправностей. Открывайте темы по порядку или выбирайте нужную систему.'],
 garage:['Гараж','garage','Гараж','Посмотрите, где установлены узлы и как они связаны. Попробуйте найти деталь на машине.'],
 damage:['Дефектовка','camera','Дефектовка по фото','Учитесь отличать видимые следы от предположений о причине.'],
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
const hints={
 career:'По одной заявке с наставником',shift:'Быстрый поиск у машины',journal:'Записи и фото поломок',guide:'С чего начать проверку',
 coach:'Слабые места и повторы',course:'Теория и проверка знаний',garage:'Найти узел на машине',damage:'Узнать повреждение',
 atlas:'Как выглядит деталь',english:'Слова и простые просьбы',a2:'Времена, фразы и связки',math:'Счёт и чтение шкал',
 workshop:'Проверить причину отказа',hydraulics:'Опыты на стенде',library:'Книги и документация',memo:'Повторить по памяти',progress:'Результаты и копии'
};
let guided=true;
try{guided=localStorage.getItem('mechanic-mode')!=='free'}catch{}
const link=key=>{
 const [name,ic]=pages[key],attrs=key==='career'?' id="cr-guided"':key==='dashboard'?' id="cr-free"':'';
 return `<a class="nav-link" data-key="${key}" title="${hints[key]||'Все разделы и занятия'}" href="#${key}"${attrs}>${icon(ic,19)}<span>${name}<small>${hints[key]||'Все разделы и занятия'}</small></span></a>`;
};
const groups=[['Разобраться в устройстве',['course','garage','atlas','library']],['Отработать навык',['math','hydraulics','damage','workshop']],['Объяснить и запомнить',['english','a2','memo','coach']]];
const aside=$('#aside');
aside.innerHTML=`<button class="logo"><span class="logo-mark">${icon('wrench',24)}</span><span>механик<b>.</b>лаб</span></button>
<nav aria-label="Мастерская">
 ${link('career')}${link('progress')}
 <div class="nav-label">На работе</div>${link('shift')}${link('journal')}
 <div class="rail-rule"></div>${link('dashboard')}
 <div id="cr-library">${link('guide')}${groups.map(([name,keys])=>'<div class="nav-label">'+name+'</div>'+keys.map(link).join('')).join('')}</div>
</nav><div class="side-foot"><a class="cr-copy" href="#progress/backup">${icon('download',16)} Копия на ПК</a><div class="version">Механик.лаб · 4.0 Final</div></div>`;
function mode(value,remember=false){
 guided=value;
 if(remember)try{localStorage.setItem('mechanic-mode',guided?'guided':'free')}catch{}
 aside.classList.toggle('cr-compact',guided);
 $('#cr-library').hidden=guided;
 $('.logo').dataset.go=guided?'career':'dashboard';
}
mode(guided);
for(const key of ['career','dashboard'])aside.querySelector('[data-key="'+key+'"]').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();mode(key==='career',true);route(key);
};
const menu=show=>{$('#aside').classList.toggle('open',show);$('#shade').hidden=!show;$('#burger')?.setAttribute('aria-expanded',String(show))};
$('#shade').onclick=()=>menu(false);
document.addEventListener('click',e=>{const btn=e.target.closest('[data-go]');if(btn)route(btn.dataset.go,btn.dataset.detail||'');if(e.target.closest('#aside a,.logo'))menu(false)});
let active='',night=false;
try{night=localStorage.getItem('mechanic-field-theme')==='dark'}catch{}
function fieldTheme(page){
 const field=['shift','guide','journal'].includes(page);
 document.documentElement.classList.toggle('sh-night',field&&night);
 if(!field)return;
 const h=$('#heading h1');
 const button=document.createElement('button');
 button.className='btn sh-theme';
 button.textContent=night?'Светлая тема':'Тёмная тема';
 button.onclick=()=>{
  night=!night;
  try{localStorage.setItem('mechanic-field-theme',night?'dark':'light')}catch{}
  button.textContent=night?'Светлая тема':'Тёмная тема';
  document.documentElement.classList.toggle('sh-night',night);
 };
 if(page==='shift')$('#heading p')?.remove();
 if(h){h.classList.add('sh-title');h.insertAdjacentElement('afterend',button)}
}
function search(){openWorkshopSearch()}
function dashboard(root){
 const reviews=Memo.due().length,task=Coach.next();
 const mastery=get('lessons',{}), done=lessons.filter(l=>mastery[l.id]?.passed),due=lessons.filter(l=>mastery[l.id]?.due<=Date.now()),next=due[0]||lessons.find(l=>!mastery[l.id]?.passed)||lessons[0];
 const card=(ic,color,h,p,t,go,detail,stat)=>`<button class="panel dash-card" data-go="${go}" data-detail="${detail}"><div><span class="tile ${color}">${icon(ic,23)}</span><span>${stat}</span></div><h3>${h}</h3><p>${p}</p><span class="text-link">${t} ${icon('next',16)}</span></button>`;
 root.innerHTML=`<div class="shift-strip">
 <button id="shift-search">${icon('search',19)} Симптом, деталь или свой случай</button>
 <a href="#shift">${icon('clock',17)} Моя смена</a>
 <a href="#journal/new">＋ Записать случай</a>
 </div><section class="home-hero"><div class="hero-copy"><div class="eyebrow">${icon('flag',16)} ${due.length?'Пора повторить':'Урок '+String(lessons.indexOf(next)+1).padStart(2,'0')+' из '+lessons.length} · ${esc(next.group)}</div><h2>${done.length||due.length?esc(next.title):'Первый день<br>в мастерской'}</h2><p>${due.length?'Попробуйте ответить на два вопроса по памяти. Объяснения откроются после проверки.':done.length?esc(next.simple):'Научитесь узнавать детали, читать показания приборов и находить причину неисправности. Начнём с безопасного осмотра машины.'}</p><div class="flow-btns"><button class="btn primary" data-go="course" data-detail="${due.length?'review-':''}${next.id}">${due.length?'Повторить урок':done.length?'Продолжить':'Начать обучение'} ${icon('next',18)}</button><a class="text-link" href="#course">Весь маршрут</a></div></div><figure class="hero-pic">${loaderDrawing()}<figcaption><strong>Wheel loader</strong> &nbsp;·&nbsp; Фронтальный погрузчик</figcaption></figure></section>
 <div class="shift-next"><a href="${esc(task.href)}"><span class="eyebrow">Следующий шаг</span><b>${esc(task.title)}</b><small>${esc(task.reason)}</small></a><a href="#coach" class="text-link">Мой план →</a></div>
 <div class="study-strip"><a href="#journal" id="shift-log">${icon('journal',17)} Бортовой журнал</a><a href="#garage/map">${icon('garage',17)} Карта узлов</a><a href="#a2">${icon('lang',17)} Времена и союзы</a><a href="#memo/review" class="${reviews?'due':''}">${icon('bookmark',17)} ${reviews?'Повторить · '+reviews:'Мои карточки'}</a><a href="#workshop/exam">${icon('flag',17)} Самостоятельная диагностика</a></div>
 ${Pro.link()}<div class="dash-title"><h2>Практика на сегодня</h2><a href="#progress">Мой прогресс ${icon('out',16)}</a></div>
 <div class="dash-cards">${card('atlas','orange','Узнать деталь','Сравните поршень и гильзу, разберите форму и назначение узла.','Открыть атлас','atlas','piston',atlasItems.length+' схем')}${card('lang','','Понять мастера','«The engine is hot.» Учитесь сообщать о проблеме и уточнять задание.','К английскому','english','',vocabulary.length+' слов и выражений')}${card('wrench','green','Найти причину','Выберите проверку, получите показания и объясните свой вывод.','Принять заявку','workshop','',diagnosticCases.reduce((n,c)=>n+c.variants.length,0)+' ситуаций')}</div>
 <div class="dash-title"><h2>Разобраться в основах</h2></div><div class="quick-links"><button class="panel" data-go="math"><span class="tile blue">${icon('math')}</span><div><h3>Математика с нуля</h3><p>От счёта предметов до формул и шкал</p></div>${icon('next',17)}</button><button class="panel" data-go="hydraulics"><span class="tile green">${icon('drop')}</span><div><h3>Стенд гидравлики</h3><p>Проверьте, как движется поршень</p></div>${icon('next',17)}</button></div>`;
 root.querySelector('#shift-search').onclick=search;
 JournalDB.list().then(rows=>{
   const n=rows.filter(x=>x.date===Journal.today()&&x.status==='done').length;
   if(root.isConnected&&rows.length)root.querySelector('#shift-log').append(' · Сегодня решено '+n);
 }).catch(()=>{});
}
function status(){
 const link=$('[data-key="memo"]'),reviews=Memo.due().length;
 link.querySelector('.note-badge')?.remove();
 if(reviews)link.insertAdjacentHTML('beforeend','<span class="note-badge">'+reviews+'</span>');
 const done=Object.values(get('lessons',{})).filter(v=>v?.passed).length;const box=$('#header-count');if(!box)return;
 if(!guided){box.textContent=done+' из '+lessons.length+' уроков';return}
 if(location.hash.startsWith('#career/pro')){
   const {won,desk}=Pro.status();
   box.textContent=won+' из '+desk.length+' заданий';
   return;
 }
 const initial=Career.summary(),extra=Campaign.summary();
 box.textContent=initial.bays<4?initial.won+' из 12 заявок':(12+extra.won)+' из '+(12+extra.total)+' заявок';
}
window.addEventListener('mlprogress',status);
window.renderRoute=()=>{
 Campaign.leave();Pro.leave();
 if(active==='journal')Journal.release();
 if((active==='english'||active==='career')&&window.speechSynthesis)window.speechSynthesis.cancel();
 if(window.stopLabMotion)window.stopLabMotion();
 if($('#overlay').open)$('#overlay').close();
 let [page,detail='']=location.hash.slice(1).split('/');try{detail=decodeURIComponent(detail)}catch{detail=''}
 const aliases={practice:'workshop',glossary:'library',simulator:'hydraulics'};page=aliases[page]||page;if(!Object.hasOwn(pages,page))page=guided?'career':'dashboard';
 if(page==='career'&&!guided)mode(true,true);
 if(page==='dashboard'&&guided)mode(false,true);
 // The career lobby is navigation. Only time spent solving a task is study time.
 studyTime.enter(page==='career'&&!detail.startsWith('replay-')&&!detail.startsWith('pro-')&&!['job','challenge','review','mission','final','recall'].includes(detail)?'':page);
 active=page;const [label,,title,desc]=pages[page];
 document.title=label+' · Механик.лаб';
 document.querySelectorAll('.nav-link').forEach(a=>{a.classList.toggle('active',a.dataset.key===page);if(a.dataset.key===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#header').innerHTML=`<div class="crumb"><button id="burger" class="icon-btn" aria-label="Открыть меню" aria-expanded="false">${icon('menu')}</button><a aria-label="На главную" href="${guided?'#career':'#dashboard'}">${icon('home',17)}</a><i>/</i><span>${label}</span></div><div class="head-right"><button id="memo-open" title="Создать карточку для повторения" aria-label="Создать карточку для повторения">${icon('bookmark',18)}<span>Запомнить</span></button><button class="search-open" aria-label="Поиск по журналу и учебнику">${icon('search',18)}<span>Поиск без интернета</span><kbd>Ctrl K</kbd></button><button class="user-chip" data-go="progress" aria-label="Мои результаты"><div><strong>${guided?'Моя карьера':'Ученик механика'}</strong><small id="header-count"></small></div><span class="avatar">М</span></button></div>`;
 $('#memo-open').onclick=()=>{
  const selection=String(window.getSelection()).trim().slice(0,2400);
  const l=page==='course'&&lessons.find(item=>item.id===detail);
  if(l&&!selection&&$('#test-lesson'))Memo.lessonCard(l);
  else Memo.open({answer:selection,source:location.hash.startsWith('#memo')?'':location.hash});
 };
 $('#burger').onclick=()=>menu(true);$('.search-open').onclick=search;status();menu(false);
 $('#heading').innerHTML='<h1>'+title+'</h1><p>'+desc+'</p>';
 const root=document.createElement('div');root.id='root';$('#root').replaceWith(root);
 $('#cr-return')?.remove();
 $('#heading').hidden=page==='career'||page==='garage';
 if(guided&&page!=='career'){
   $('#heading').insertAdjacentHTML('beforebegin','<a id="cr-return" href="#career">'+icon('back',16)+' К карьере</a>');
 }
 const renders={career:Career.render,dashboard,damage:Damage.render,shift:renderShift,coach:renderCoach,journal:Journal.render,guide:renderGuide,memo:Memo.render,garage:Orientation.render,a2:window.renderA2,course:renderCourse,atlas:renderAtlas,english:renderEnglish,workshop:renderWorkshop,math:renderMath,hydraulics:renderHydraulics,library:renderLibrary,progress:renderProgress};
 window.scrollTo(0,0);renders[page](root,detail||undefined);fieldTheme(page);
};
window.addEventListener('hashchange',window.renderRoute);
setInterval(()=>{status();if(active==='career')Career.refresh();if(active==='dashboard'){const a=document.querySelector('.study-strip a[href="#memo/review"]'),n=Memo.due().length;if(a&&n){a.innerHTML=icon('bookmark',17)+' Повторить · '+n;a.classList.add('due')}}},30000);
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.code==='KeyK'||e.key.toLowerCase()==='k')){e.preventDefault();search()}if(e.key==='Escape')menu(false)});
window.renderRoute();
})();
