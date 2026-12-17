(() => {
'use strict';
const {esc,icon,shuffle}=Lab;
const names=['Допуск и инструмент','Палец и втулка','Скол зуба','Два цилиндра'];
const pick=options=>options[Math.floor(Math.random()*options.length)];
const mm=n=>(n/100).toFixed(2).replace('.',',');
const limit=`<span class="ct-kicker">На учебном стенде</span>`;

function render(root,n,onPass){
 const trial=[sequence,gap,gear,flow][n];
 if(!trial)throw RangeError('Нет такого испытания');
 root.innerHTML=`<section class="ct-bench panel">
   <div class="ct-work"></div><div class="ct-feedback" role="status" aria-live="polite"></div>
   <button type="button" class="btn primary ct-finish" hidden>Завершить испытание ${icon('check',18)}</button>
 </section>`;
 const bench=root.firstElementChild, work=bench.querySelector('.ct-work'), status=bench.querySelector('.ct-feedback'), finish=bench.querySelector('.ct-finish');
 const tell=(message,ok=false)=>{
  status.classList.toggle('ct-good',ok);
  status.textContent=message;
 };
 function solved(message){
  if(!finish.hidden)return;
  work.querySelectorAll('button,input').forEach(el=>el.disabled=true);
  tell(message,true);
  finish.hidden=false;
  finish.focus({preventScroll:true});
  status.scrollIntoView({block:'nearest'});
  finish.scrollIntoView({block:'nearest'});
  finish.addEventListener('click',()=>{
    finish.disabled=true;
    if(root.contains(bench))onPass();
  },{once:true});
 }
 trial(work,tell,solved);
}

function sequence(work,tell,solved){
 const steps=[
  'Из безопасной зоны согласовать связь и маршрут с мастером и машинистом',
  'Дождаться, пока мастер проверит блокировки и защиту от остаточной энергии',
  'Получить у мастера допуск и пройти к посту по согласованному пути'
 ];
 const why=[
  'Сначала выясни, кто управляет погрузчиком и как вы будете связываться. Оставайся за границей опасной зоны.',
  'Даже с выключенным двигателем стрела может опуститься. До допуска мастер должен изолировать источники энергии, зафиксировать оборудование и проверить защиту.'
 ];
 const size=pick([13,17,19]), options=shuffle([size-1,size,size+1]);
 const order=shuffle([0,1,2]);
 if(order.every((v,i)=>v===i))order.reverse();
 work.innerHTML=`${limit}
   <h3>Как попасть на пост у погрузчика?</h3>
   <p>Пока машина работает, ты за ограждением. Расставь действия по порядку, затем подбери инструмент.</p>
   <ol class="ct-steps"></ol>
   <div class="ct-picks">${order.map((s,i)=>`<button type="button" data-ct-step="${s}"><span>${'АБВ'[i]}</span>${steps[s]}</button>`).join('')}</div>
   <div class="ct-actions">
    <button type="button" class="btn ct-undo">${icon('back',15)} Отменить шаг</button>
    <button type="button" class="btn primary ct-check">Проверить порядок</button>
   </div>
   <div class="ct-socket" hidden>
    <h3>Какая головка подойдёт?</h3>
    <p>На учебном столе шестигранный болт. Между противоположными плоскими гранями ${size} мм. Все головки подходят к трещотке.</p>
    <div class="ct-heads">${options.map(s=>`<button type="button" data-ct-size="${s}">
     <svg viewBox="0 0 80 63" aria-hidden="true">
      <ellipse cx="40" cy="56" rx="29" ry="5" fill="#e3e5f2"/>
      <path d="M13 19V41a27 14 0 0 0 54 0V19" fill="#9baac0" stroke="#374460" stroke-width="2"/>
      <path d="M21 26V50M27 31V52" stroke="#dce6f5" stroke-width="4"/>
      <ellipse cx="40" cy="19" rx="27" ry="14" fill="#e4ebf3" stroke="#374460" stroke-width="2"/>
      <path d="M${40-s} 19l${s/2} -${s*.5}h${s}l${s/2} ${s*.5} -${s/2} ${s*.5}h-${s}Z" fill="#374460"/>
     </svg>${s} мм</button>`).join('')}</div>
   </div>`;
 const chain=[], list=work.querySelector('.ct-steps'), picks=work.querySelector('.ct-picks'), actions=work.querySelector('.ct-actions'), undo=work.querySelector('.ct-undo'), check=work.querySelector('.ct-check');
 const draw=()=>{
  list.innerHTML=steps.map((_,i)=>`<li class="${i<chain.length?'ct-filled':''}"><span>${i+1}</span>${steps[chain[i]]||'Выбери действие'}</li>`).join('');
  for(const b of picks.children)b.hidden=chain.includes(+b.dataset.ctStep);
  undo.disabled=!chain.length;
  check.disabled=chain.length!==steps.length;
  tell('');
 };
 picks.onclick=e=>{
  const b=e.target.closest('[data-ct-step]');
  if(!b||b.hidden)return;
  chain.push(+b.dataset.ctStep);
  draw();
  (picks.querySelector('button:not([hidden])')||check).focus();
 };
 undo.onclick=()=>{
  const back=chain.pop();
  draw();
  picks.querySelector(`[data-ct-step="${back}"]`).focus();
 };
 check.onclick=()=>{
  if(chain.length!==steps.length)return;
  const missed=chain.findIndex((v,i)=>v!==i);
  if(missed!==-1){
   chain.length=missed;
   draw();
   tell(why[missed]+' Попробуй ещё раз.');
   picks.querySelector('button:not([hidden])').focus();
   return;
  }
  actions.hidden=picks.hidden=true;
  work.querySelector('.ct-socket').hidden=false;
  tell('');
  work.querySelector('[data-ct-size]').focus();
 };
 for(const b of work.querySelectorAll('[data-ct-size]'))b.onclick=()=>{
  select(b);
  if(+b.dataset.ctSize!==size)return tell(+b.dataset.ctSize<size?'Меньшая головка не сядет на грани. Подбери размер по расстоянию между ними.':'Лишний зазор может привести к срыву граней. Сверь размер головки с расстоянием между плоскими гранями.');
  solved(`Верно. После допуска ты подобрал головку на ${size} мм по граням болта. Буква М с числом в обозначении резьбы описывает другую величину.`);
 };
 draw();
}

function select(btn){
 for(const b of btn.parentElement.children)b.setAttribute('aria-pressed',String(b===btn));
}

function gap(work,tell,solved){
 const pin=pick([1800,2000,2500,3000]), clearance=pick([5,10,15,20,25,30,35,40]), bore=pin+clearance;
 const outcome=clearance<10?0:clearance>30?2:1;
 const labels=['Меньше нормы','В пределах','Больше нормы'];
 const part=(name,value,ring)=>`<figure>
   <svg viewBox="0 0 150 126" aria-hidden="true">
    <circle cx="75" cy="63" r="${ring?56:39}" fill="#a8b9d3" stroke="#364963" stroke-width="2"/>
    ${ring?'<circle cx="75" cy="63" r="42" fill="#f5f7fe" stroke="#364963" stroke-width="2"/>':''}
    <path d="M75 2V124M11 63H139" stroke="#53617f" stroke-dasharray="7 4 2 4" opacity=".6"/>
    <path d="M${ring?33:36} 63h${ring?84:78}" stroke="#4732b3" stroke-width="2.5"/>
    <path d="M${ring?33:36} 63l10 -5v10ZM${ring?117:114} 63l-10 -5v10Z" fill="#4732b3"/>
   </svg><figcaption>${name}<b>${mm(value)} мм</b></figcaption></figure>`;
 work.innerHTML=`${limit}
   <h3>Пройдёт ли пара проверку?</h3>
   <p>Вот два диаметра. Допустимый диаметральный зазор на стенде от 0,10 до 0,30 мм включительно.</p>
   <div class="ct-drawing">${part('Отверстие',bore,true)}${part('Палец',pin,false)}</div>
   <small>Эскиз без масштаба. Ориентируйся на числа.</small>
   <form novalidate>
    <label class="ct-measure">Зазор в мм<input type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="0,00"></label>
    <div class="ct-limits">${labels.map((t,i)=>`<button type="button" aria-pressed="false" data-ct-limit="${i}">${t}</button>`).join('')}</div>
    <button class="btn primary" type="submit">Сверить с картой</button>
   </form>`;
 const input=work.querySelector('input'), form=work.querySelector('form');
 input.oninput=()=>tell('');
 for(const b of work.querySelectorAll('[data-ct-limit]'))b.onclick=()=>{select(b);tell('')};
 form.onsubmit=e=>{
  e.preventDefault();
  const value=input.value.trim().replace(',','.'), picked=form.querySelector('[aria-pressed=true]');
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)){
   tell('Введи число в миллиметрах. Дробную часть можно отделить запятой или точкой.');
   input.focus();
  }else if(Number(value)!==clearance/100){
   tell(`Из диаметра отверстия вычти диаметр пальца. Здесь целая часть у них одинаковая. Сравни две цифры после запятой, это сотые доли миллиметра. Делить результат пополам не нужно.`);
   input.focus();
  }else if(!picked){
   tell('Число верное. Сравни зазор с обеими границами и выбери результат.');
   work.querySelector('[data-ct-limit]').focus();
  }else if(+picked.dataset.ctLimit!==outcome){
   tell('Зазор вычислен верно. Сравни его в сотых миллиметра с 10 и 30. Оба крайних значения входят в норму.');
  }else{
   solved(`${mm(bore)} − ${mm(pin)} = ${mm(clearance)} мм. ${['Зазор мал, при нагреве детали могут заклинить.','Зазор соответствует учебной карте.','Зазор велик, палец может стучать во втулке.'][outcome]} Для реального узла возьми пределы изготовителя.`);
  }
 };
}

function gear(work,tell,solved){
 const c=window.damageAtlas.find(x=>x.id==='mech-gear-teeth');
 const [x,y,w,h]=c.area;
 const points=[[26,16],[47,14],[69,28],[89,50]], numbers=shuffle([1,2,3,4]);
 const license=c.licenseUrl?`<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.license)}</a>`:esc(c.license);
 work.innerHTML=`${limit}
   <h3>У какого зуба отсутствует часть металла?</h3>
   <p>Сравни вершины зубьев. Нажми на номер возле скола.</p>
   <figure class="ct-inspect">
    <div class="ct-photo">
     <img src="${esc(c.src)}" alt="Четыре отмеченных зуба на верхнем краю шестерни">
     ${points.map(([left,top],i)=>`<button type="button" data-ct-tooth="${i}" style="left:${left}%;top:${top}%" aria-label="Зуб ${numbers[i]}"><span>${numbers[i]}</span></button>`).join('')}
     <span hidden class="ct-found" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>
    </div>
    <figcaption>Фото · ${esc(c.author)} · ${license} <a class="ct-source" hidden href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></figcaption>
   </figure>`;
 for(const b of work.querySelectorAll('[data-ct-tooth]'))b.onclick=()=>{
   const choice=+b.dataset.ctTooth;
   if(choice!==2){
    b.setAttribute('aria-pressed','true');
    tell(['У этого зуба видна ровная верхняя площадка. Найди место, где от неё осталась острая кромка.','У этого зуба сверху видна грань. Сравни её контур с вершинами остальных зубьев.','','Из-за поворота колеса этот зуб наклонён. Смотри на форму площадки, ищи рваный край.'][choice]);
    return;
   }
   work.querySelector('.ct-found').hidden=false;
   work.querySelector('.ct-source').hidden=false;
   for(const item of work.querySelectorAll('[data-ct-tooth]'))item.hidden=true;
   solved(`Да, это зуб № ${numbers[choice]}. ${c.see} По фото причину не установить. ${c.check}`);
 };
}

function flow(work,tell,solved){
 const feeds=shuffle([pick([[6,2],[8,2]]),pick([[2,1],[5,1]])]);
 const rates=feeds.map(([volume,time])=>volume/time);
 const labels=['А','Б'], winner=rates[0]>rates[1]?0:1;
 const reasons=['За минуту в него поступит больше масла','Давление этого цилиндра точно выше','У этого поршня меньше площадь'];
 const compare=feeds.map(([volume,time],i)=>`${labels[i]} · ${volume} ÷ ${time} = ${rates[i]} л/мин`).join('. ');
 work.innerHTML=`${limit}
   <h3>Какой шток выдвинется быстрее?</h3>
   <p>У двух одинаковых гидроцилиндров измерили подачу масла за разное время. Поток постоянный, потерь нет. Выбери ёмкость.</p>
   <div class="ct-vessels">${feeds.map(([volume,time],i)=>`<button type="button" aria-pressed="false" data-ct-jar="${i}">
    <b>Цилиндр ${labels[i]}</b>
    <span class="ct-jar" aria-hidden="true">
     <span class="ct-oil" style="height:${volume*10}%"></span>
     ${Array.from({length:9},(_,j)=>`<i style="bottom:${(j+1)*10}%"></i>`).join('')}
    </span>
    <strong>${volume} л за ${time} мин</strong>
   </button>`).join('')}</div>
   <div class="ct-why" hidden>
    <h3>Почему здесь шток быстрее?</h3>
    <div class="ct-picks">${shuffle([0,1,2]).map(i=>`<button type="button" data-ct-reason="${i}">${reasons[i]}</button>`).join('')}</div>
   </div>`;
 const why=work.querySelector('.ct-why');
 for(const b of work.querySelectorAll('[data-ct-jar]'))b.onclick=()=>{
   select(b);
   if(+b.dataset.ctJar!==winner){
    why.hidden=true;
    tell('Сравни объём за одну минуту. Если масло собирали две минуты, раздели число литров на два. Теперь сравни расходы.');
    return;
   }
   tell('');
   for(const reason of why.querySelectorAll('button'))reason.setAttribute('aria-pressed','false');
   why.hidden=false;
   why.querySelector('button').focus();
 };
 for(const b of why.querySelectorAll('[data-ct-reason]'))b.onclick=()=>{
   select(b);
   const i=+b.dataset.ctReason;
   if(i!==0)return tell(i===1?'Давление зависит от нагрузки. Мы сравниваем объёмы масла за одно и то же время.':'По условию цилиндры одинаковы. Вспомни, чем отличаются их потоки.');
   solved(`${compare}. У цилиндра ${labels[winner]} расход больше. За минуту масло сдвинет такой же поршень дальше.`);
 };
}
window.CareerTrials={names,render};
})();
