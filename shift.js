(() => {
'use strict';
const {esc,icon}=Lab;
const norm=v=>v.trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
const display=d=>d.split('-').reverse().join('.');
const state={open:'В работе',check:'Проверить',done:'Решено'};
const levels={solo:'Самостоятельно',hint:'С подсказкой',lead:'С наставником'};
const short=(s,n=110)=>esc(s.length>n?s.slice(0,n)+'…':s);
function row(c){
 return `<a class="sh-row" href="#journal/${c.id}"><div><small>${display(c.date)} · ${state[c.status]}${c.work?.level?' · '+levels[c.work.level]:''}</small><strong>${short(c.machine,80)}</strong><span>${short(c.symptom)}</span></div>${icon('next',17)}</a>`;
}
function fleet(entries){
 const result=new Map();
 for(const c of entries){
  const key=norm(c.machine);
  if(!result.has(key))result.set(key,[]);
  result.get(key).push(c);
 }
 return [...result.values()];
}
const link=(href,ico,text,tip)=>`<a class="sh-tile" href="#${href}">${icon(ico,23)}<b>${text}</b><small>${tip}</small></a>`;
function history(root,entries,id){
 const units=fleet(entries),target=units.find(list=>list.some(c=>c.id===id));
 const box=root.querySelector('#sh-content');
 if(target){
  const c=target[0],parts=new Set(),repeats=new Map();
  for(const e of target){
   if(e.work?.parts)parts.add(e.work.parts);
   const s=norm(e.symptom);
   repeats.set(s,(repeats.get(s)||0)+1);
  }
  box.innerHTML=`<div class="jr-between"><a class="text-link" href="#shift/history">← Вся техника</a><a class="btn primary" href="#journal/unit-${c.id}">＋ Случай по машине</a></div>
   <section class="panel sh-block"><h2>${esc(c.machine)}</h2><p>Записей — ${target.length}. В работе или на проверке — ${target.filter(j=>j.status!=='done').length}.</p>
    ${parts.size?'<details><summary>Использованные детали</summary>'+[...parts].map(p=>'<p>'+esc(p)+'</p>').join('')+'</details>':''}
    ${[...repeats.entries()].filter(([,n])=>n>1).map(([k,n])=>'<p class="sh-alert">Похожая жалоба повторялась '+n+' раз · '+short(k)+'</p>').join('')}
    ${target.map(row).join('')}</section>`;
  return;
 }
 box.innerHTML=`<section class="panel sh-block"><h2>История техники</h2>
  <label class="jr-input">Номер машины, симптом или запчасть<input id="sh-filter" type="search" placeholder="Например, EX-24"></label>
  <p class="fine muted">Записи с одинаковым названием машины собраны вместе. Указывайте бортовой номер, чтобы различать машины.</p>
  <div id="sh-units"></div></section>`;
 const input=box.querySelector('input');
 function filter(){
  const q=norm(input.value);
  box.querySelector('#sh-units').innerHTML=units.filter(rows=>rows.some(c=>norm([c.machine,c.symptom,c.work?.parts].join(' ')).includes(q))).map(rows=>{
   const c=rows[0];
   return `<a class="sh-row" href="#shift/unit-${c.id}"><div><strong>${esc(c.machine)}</strong><small>Записей — ${rows.length} · последнее обращение ${display(c.date)}</small><span>${short(c.symptom)}</span></div>${icon('next',18)}</a>`;
  }).join('')||(units.length?'Совпадений нет. Попробуйте часть номера.':'Техника появится здесь после первой записи. <a href="#journal/new">Записать случай</a>');
 }
 input.oninput=filter;filter();
}
function tools(box){
 box.innerHTML=`<div class="sh-layout">
 <section class="panel sh-block">
  <span class="eyebrow">Палец и втулка</span><h2>Диаметральный зазор</h2>
  <p>Вычтите размер пальца из размера отверстия во втулке. Сравнивайте измерения при одинаковой температуре и по карте изготовителя.</p>
  <form id="sh-gap">
   ${[['bore','Диаметр отверстия, мм','50,08'],['pin','Диаметр пальца, мм','49,96'],['limit','Предельный зазор из карты, мм','Необязательно']].map(([id,name,example])=>`<label class="jr-input">${name}<input type="text" inputmode="decimal" maxlength="14" name="${id}" placeholder="${example}"></label>`).join('')}
   <div class="jr-toolbar"><button type="submit" class="btn primary">Рассчитать</button><button id="sh-demo" type="button" class="btn">Пример</button><button class="text-link" type="reset">Очистить</button></div>
   <output aria-live="polite"></output>
  </form>
  <p class="fine muted">Для оценки износа нужны замеры в нескольких сечениях и направлениях. Сравнение с одним пределом не подтверждает исправность узла.</p>
 </section>
 <section class="panel sh-block"><h2>Единицы и шкалы</h2>
 ${link('math/converter','math','Пересчёт единиц','Давление, длина, объём и другие величины')}
 ${link('math/scales','chart','Чтение шкал','Потренироваться на рисунках приборов')}
 <a href="#library/clearance" id="sh-gap-guide" class="text-link">Что такое зазор →</a></section></div>`;
 const form=box.querySelector('form'),out=form.querySelector('output');
 const number=s=>/^\d{1,6}([.,]\d{1,6})?$/.test(s.trim())?Math.round(Number(s.trim().replace(',','.'))*1e6):NaN;
 const fmt=n=>(n/1e6).toLocaleString('ru-RU',{maximumFractionDigits:6});
 function calculate(){
  const [a,b,l]=['bore','pin','limit'].map(k=>number(form.elements[k].value));
  if(!(a>0&&b>0)||form.elements.limit.value.trim()&&!(l>=0)){out.textContent='Укажите положительные размеры в мм. Предел можно оставить пустым.';return}
  const d=a-b;
  out.textContent=fmt(a)+' − '+fmt(b)+' = '+fmt(d)+' мм. '+(d<0?'Палец крупнее отверстия. Проверьте размеры и вид посадки по чертежу.':!Number.isFinite(l)?'Для оценки нужен допуск именно этой пары.':d>l?'Больше указанного предела на '+fmt(d-l)+' мм.':d===l?'На указанном пределе. Сверьте критерий выбраковки.':'Меньше указанного предела на '+fmt(l-d)+' мм.');
 }
 form.onsubmit=e=>{e.preventDefault();calculate()};
 form.oninput=form.onreset=()=>{out.textContent=''};
 box.querySelector('#sh-demo').onclick=()=>{
  ['50,08','49,96','0,10'].forEach((s,i)=>form.elements[i].value=s);
  calculate();out.textContent+=' Это учебный пример. Цифры вымышлены.';
 };
 box.querySelector('#sh-gap-guide').onclick=e=>{e.preventDefault();openWorkshopSearch('Зазор')};
}
function home(root,entries,draft){
 const day=Journal.today(),finished=entries.filter(c=>c.status==='done'),today=finished.filter(c=>c.date===day);
 const todo=entries.filter(c=>c.status!=='done');
 const fresh=draft?'journal/draft':'journal/new';
 const box=root.querySelector('#sh-content');
 box.innerHTML=`<div class="sh-layout">
 <div class="sh-primary">
  <div class="sh-board"><span class="sh-date">${icon('clock',16)} ${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}</span>
   <button id="sh-search">${icon('search',20)}<span>Что случилось с машиной?</span>${icon('next',18)}</button>
   <div class="sh-chips">${['Не заводится','Не тянет','Пинается КПП','РВД'].map(s=>'<button data-quick>'+s+'</button>').join('')}</div>
   <a class="sh-new" href="#${fresh}">${icon('camera',21)} ${draft?'Продолжить черновик':'Записать случай с фото'} ${icon('next',19)}</a>
  </div>
  <div class="sh-tiles">
   ${link('guide','guide','По симптомам',fieldGuide.length+' разборов')}
   ${link('shift/history','garage','История техники','По машине и запчастям')}
   ${link('shift/tools','math','Калькуляторы','Зазор, единицы, шкалы')}
   ${link('workshop/exam','wrench','Первая проверка','Учебная заявка')}
  </div>
  <a href="#damage" class="sh-repairs">${icon('camera',20)} Дефектовка по фото ${icon('next',17)}</a>
  <a href="#shift/repairs" class="sh-repairs">${icon('book',20)} Разобрать работу по шагам ${icon('next',17)}</a>
 </div>
 <section class="panel sh-block sh-today"><div class="jr-between"><h2>На смене</h2><a class="text-link" href="#journal">Журнал →</a></div>
  <div class="sh-counts"><a href="#journal/done"><b>${today.length}</b>Решено сегодня</a><a href="#journal/todo"><b>${todo.length}</b>Ждут решения</a></div>
  <div id="sh-coach"></div>
  ${entries.length?'<h3>Последние случаи</h3>'+entries.slice(0,3).map(row).join(''):'<p>Укажите машину и симптом. После ремонта добавьте, что проверили и почему это помогло.</p>'}
  <a class="text-link" href="#journal/backup">${icon('download',16)} Копия журнала с фото</a>
 </section></div>`;
 box.querySelector('#sh-search').onclick=()=>openWorkshopSearch();
 box.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>openWorkshopSearch(b.textContent));
 if(window.ShiftCoach)ShiftCoach.plan(box.querySelector('#sh-coach'),entries);
}
window.renderShift=async(root,detail='')=>{
 const current=detail.startsWith('unit-')?'history':detail;
 root.innerHTML=`<div class="sh-nav tabs">${[['','Сегодня'],['history','Техника'],['tools','Расчёты'],['install','Без сети']].map(([key,title])=>'<button class="'+(key===current?'active':'')+'" data-go="shift" data-detail="'+key+'">'+title+'</button>').join('')}</div><div id="sh-content"></div>`;
 const box=root.querySelector('#sh-content');
 if(current==='repairs')return Repairs.render(box);
 if(current==='tools')return tools(box);
 if(current==='install')return ShiftInstall.render(box);
 let entries=[],draft;
 try{[entries,draft]=await Promise.all([JournalDB.list(),JournalDB.getDraft()])}
 catch{root.insertAdjacentHTML('afterbegin','<p class="jr-warning">Записи недоступны в этом браузере. Справочник и расчёты работают.</p>')}
 if(!root.isConnected)return;
 if(current==='history')return history(root,entries,detail.slice(5));
 home(root,entries,draft);
};
})();
