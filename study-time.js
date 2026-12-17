(() => {
'use strict';
const sections = {
  career:'Карьера механика',damage:'Дефектовка по фото',coach:'Мой план и экзамены',guide:'Поиск по симптомам',
  memo:'Повторение по карточкам', garage:'Гараж', a2:'Шаг к A2',
  course:'Маршрут обучения', atlas:'Атлас деталей', english:'Английский',
  math:'Математика', workshop:'Диагностика', hydraulics:'Гидролаборатория',
  library:'Мануал и книги'
};
const valid = value => value && typeof value==='object' && !Array.isArray(value) &&
  Object.entries(value).every(([k,v])=>Object.hasOwn(sections,k)&&Number.isSafeInteger(v)&&v>=0);
const limit=90000;
let active='', since=0, until=0, pending=0;
function save(){
  if(!active||pending<1)return;
  const times=Lab.get('times',{});
  times[active]=(times[active]||0)+Math.floor(pending);
  pending=0;
  Lab.set('times',times);
}
function update(wake=false,flush=false){
  const t=performance.now();
  pending+=Math.max(0,Math.min(t,until)-since);
  since=t;
  if(wake&&active&&document.visibilityState==='visible'&&document.hasFocus())until=t+limit;
  if(flush||pending>=15000)save();
}
function stop(){
  update(false,true);
  until=0;
}
function enter(section){
  stop();
  active=Object.hasOwn(sections,section)?section:'';
  update(true);
}
for(const evt of ['keydown','pointerdown','wheel','touchstart','focus']){
  window.addEventListener(evt,()=>update(true),{passive:true});
}
window.addEventListener('blur',stop);
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>document.hidden?stop():update(true));
setInterval(()=>update(),5000);
function duration(ms){
  const min=Math.floor(ms/60000);
  if(min<1)return ms?'меньше минуты':'0 мин';
  return (min>=60?Math.floor(min/60)+' ч ':'')+min%60+' мин';
}
function overview(){
  const times=Lab.get('times',{});
  const total=duration(Object.values(times).reduce((s,t)=>s+t,0));
  const plan=[
    ['Урок с проверкой',lessons.length,6,12],
    ['Схема в гараже',window.garagePrint?.length||0,6,12],
    ['Тема английского A2 с упражнениями',a2Print.length,8,16],
    ['Опыт с гидросхемой',window.benchExperiments?.length||0,8,15],
    ['Проверка по направлению диагностики',4,15,30],
    ['Узел в атласе',atlasItems.length,2,4],
    ['Задача по математике',mathTopics.reduce((n,t)=>n+t.tasks.length,0),2,4],
    ['Опыт на стенде',labExperiments.length,7,15],
    ['Ситуация в диагностике',diagnosticCases.reduce((n,c)=>n+c.variants.length,0),12,25],
    ['Разбор фрагмента книги',readings.length,5,10],
    ['Слово или выражение с примером',vocabulary.length,1,2],
    ['Задание по грамматике',englishPrint.topics.reduce((n,t)=>n+t.examples.length,0),1,2],
    ['Диалог с мастером',englishPrint.dialogs.length,1,2],
    ['Отчёт на английском',englishPrint.reports.length,5,10]
  ];
  const range=[2,3].map(index=>plan.reduce((sum,row)=>sum+row[1]*row[index],0));
  const estimate=range.map(n=>Math.round(n/60)).join('–')+' ч';
  const html=`<section class="panel progress-panel study-time">
    <div class="time-row"><div><span class="eyebrow">Время в занятиях</span><h2>${total}</h2></div>
    <div><span class="eyebrow">План на первый проход</span><h2>≈ ${estimate}</h2></div></div>
    <details><summary>Время по разделам и расчёт плана</summary>
    <p>Счётчик работает в открытом учебном разделе, пока окно в фокусе. Отсчёт замирает через 90 секунд без нажатий и прокрутки. Чтение отдельного учебника и работа на машине сюда не входят.</p>
    <ul class="time-list">${Object.entries(sections).map(([id,name])=>'<li>'+name+' <b>'+duration(times[id]||0)+'</b></li>').join('')}</ul>
    <h3>Сколько времени отвести на занятия</h3>
    <p>Это ориентир для планирования. Для каждого вида занятий умножаем число заданий на примерное время одной попытки. Ваш темп может отличаться.</p>
    <ul class="time-list">${plan.map(([title,n,low,high])=>'<li>'+title+' <b>'+n+' × '+low+'–'+high+' мин</b></li>').join('')}</ul>
    <label>Минут в день <select id="study-pace">${[15,30,45,60,90].map(n=>'<option '+(n===30?'selected':'')+'>'+n+'</option>').join('')}</select></label>
    <p id="pace-result" aria-live="polite"></p>
    <p class="fine muted">План не учитывает повторения, дополнительные упражнения с фразами, самостоятельное чтение источников и практику с наставником. Профпригодность оценивают по работе на технике.</p>
    </details></section>`;
  function bind(root){
    const select=root.querySelector('#study-pace');
    select.onchange=()=>root.querySelector('#pace-result').textContent='Примерно '+range.map(n=>Math.ceil(n/Number(select.value))).join('–')+' учебных дней при таком темпе.';
    select.onchange();
  }
  return {total,estimate,html,bind};
}
window.studyTime={enter,valid,overview};
})();
