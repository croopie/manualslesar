'use strict';
(() => {
  // The axle order runs from the cab to the rear. These are examples of
  // conventional mechanical layouts, not inferences from the formula alone.
  const layouts = [
    {id:'4x2', axes:'SD', xs:[124,537], description:'Две оси. Передние колёса поворачивают, задний мост получает тягу. Здесь шесть шин, но только четыре колёсные позиции.'},
    {id:'6x2', axes:'SDT', xs:[114,433,584], description:'Три оси, один ведущий мост. Здесь дополнительная ось стоит за ним. Бывает и наоборот. По одной формуле место ведущего моста определить нельзя.'},
    {id:'6x4', axes:'SDD', xs:[114,433,584], description:'Три оси. Средний и задний мосты ведущие. Короткий кардан передаёт вращение от среднего моста к заднему. В этой схеме десять шин занимают шесть позиций.'},
    {id:'8x4', axes:'SSDD', xs:[106,254,456,605], description:'Четыре оси, два ведущих моста. В этом примере колёса двух передних осей поворачивают. Какие оси управляемые, уточняют по схеме шасси.'}
  ];
  const pusher = {...layouts[1], axes:'SPD'};
  const roles = {
    S:{ru:'Управляемая ось',en:'Steer axle',color:'#6645ce'},
    D:{ru:'Ведущий мост',en:'Drive axle',color:'#087c5a'},
    T:{ru:'Дополнительная задняя ось',en:'Tag axle',color:'#58647d'},
    P:{ru:'Дополнительная ось перед ведущей',en:'Pusher axle',color:'#58647d'}
  };
  const name = layout => layout.id.replace('x','×');
  const driven = layout => [...layout.axes].filter(type=>type==='D').length;
  const count = n => n+' оси';
  const shaft = layout => {
    const i = layout.axes.indexOf('D')+1;
    return driven(layout)===2
      ? `Кардан от коробки передач (КПП) крутит входной вал моста №${i}. Часть момента идёт дальше через короткий кардан к мосту №${i+1}.`
      : `Кардан передаёт вращение от коробки передач (КПП) к мосту №${i}.`;
  };
  const legend = `<div class="wf-legend">${[['S','Управляемая'],['D','Ведущая'],['T','Дополнительная']].map(([type,title])=>`<span><i style="background:${roles[type].color}"></i>${title}</span>`).join('')}</div>`;

  // Small profile views keep the four axle layouts visible at once.
  function profile(layout,raised=false) {
    const wheels = layout.xs.map((x,i)=>`<g transform="translate(${Math.round(x/4)} ${raised&&'TP'.includes(layout.axes[i])?39:48})">
      <circle r="12" fill="#26344e" stroke="#fff" stroke-width="2"/>
      <circle r="7" fill="${roles[layout.axes[i]].color}" stroke="#e7eaf4" stroke-width="1.5"/>
      <circle r="2.6" fill="#fff"/></g>`).join('');
    return `<svg viewBox="0 0 180 63" aria-hidden="true">
      <path d="M5 57H175" stroke="#dee2ee" stroke-width="2"/>
      <rect x="18" y="36" width="153" height="9" rx="2" fill="#54617a"/>
      <path d="M4 45V29L13 9Q15 5 20 5H46Q50 5 50 9V44H42L36 35H22L15 45Z" fill="#6976a5" stroke="#48527a" stroke-width="1.7"/>
      <path d="M10 28L17 12H36V24L21 28Z" fill="#d6edfa"/>
      <path d="M19 11L14 29M41 12V33" stroke="#505d82" stroke-width="2"/>
      <path d="M5 38H13M31 29H36" stroke="#ffe6a8" stroke-width="3"/>
      <rect x="52" y="25" width="${layout.id==='8x4'?24:33}" height="10" rx="2" fill="#a5aec3"/>
      <rect x="167" y="37" width="5" height="7" rx="1" fill="#db6a4e"/>${wheels}</svg>`;
  }

  function liftViews(layout) {
    return `<details class="wf-lift">
      <summary>Что меняется при подъёме оси?</summary>
      <div>
        <figure>${profile(layout)}<figcaption>6×2 · ось опущена</figcaption></figure>
        <figure>${profile(layout,true)}<figcaption>6×2 · ось поднята</figcaption></figure>
      </div>
      <p>Здесь дополнительная ось №${layout===pusher?2:3} подъёмная (<span lang="en">lift axle</span>). Когда её шины над дорогой, нагрузку несут две другие оси. Привод остаётся на одном мосту, формула шасси сохраняется.</p>
    </details>`;
  }

  function tyre(x,y,h,color) {
    const grooves = [6,h-6].map(d=>`<path d="M-47 ${d}H47" stroke="#48516b" stroke-width="2"/>`).join('');
    return `<g transform="translate(${x} ${y})" data-wf-tyre="">
      <rect x="-52" width="104" height="${h}" rx="7" fill="#252e46"/>
      ${grooves}<rect x="-43" y="${h/2-4}" width="86" height="8" rx="4" fill="${color}"/>
      <path d="M-32 ${h/2}H32" stroke="#fff" stroke-width="2" stroke-dasharray="5 8" opacity=".75"/>
    </g>`;
  }

  function axle(x,type,index) {
    const {color,ru}=roles[type], drive=type==='D', steer=type==='S';
    const tires=drive?[[15,28],[46,28],[214,28],[245,28]]:[[20,41],[227,41]];
    return `<g data-wf-role="${type}"><title>Ось ${index+1}. ${ru}</title>
      ${steer?`<path d="M${x} 65l26 12v134l-26 12" fill="none" stroke="#9088bb" stroke-width="6" stroke-linejoin="round"/>`:''}
      <rect x="${x-10}" y="49" width="20" height="190" rx="6" fill="${color}"/>
      ${[73,215].map(y=>`<rect x="${x-18}" y="${y-7}" width="36" height="14" rx="4" fill="${color}" stroke="#fafaff" stroke-width="2"/>`).join('')}
      ${tires.map(([y,h])=>tyre(x,y,h,color)).join('')}
      ${drive?`<g transform="translate(${x} 144)">
        <path d="M-42 -16L-19 -22H20L34 -12V12L20 22H-19L-42 16Z" fill="#17514a"/>
        <circle r="28" fill="${color}" stroke="#b1e6d2" stroke-width="4"/>
        <circle r="17" fill="none" stroke="#9bdcc5" stroke-width="3" stroke-dasharray="4 7"/>
        <circle r="6" fill="#fff"/></g>`:''}
    </g>`;
  }

  function drawing(layout,showPath=false) {
    const {axes,xs}=layout;
    const first=xs[axes.indexOf('D')],last=xs[axes.lastIndexOf('D')];
    const title=Array.from(axes,(type,i)=>`${i+1} — ${roles[type].ru.toLowerCase()}`).join(', ');
    const links = [first,last].filter((x,i)=>!i || first!==last);
    const driveLine = links.map((x,i)=>{
      const start=i?first+23:213;
      return `<path d="M${start} 144H${x-30}" stroke="#f0f5fa" stroke-width="26"/>
        <path d="M${start} 144H${x-30}" stroke="#087c5a" stroke-width="14"/>
        ${[start,x-44].map(a=>`<rect x="${a}" y="130" width="14" height="28" rx="4" fill="#205553"/>`).join('')}`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 288" role="img" aria-label="Кабина слева. ${title}" stroke-linejoin="round">
      <path d="M42 12H183Q197 12 197 26V262Q197 276 183 276H42Q13 274 13 247V41Q13 14 42 12Z" fill="#dfe5f5" stroke="#a4b0cf" stroke-width="3"/>
      <path d="M34 29L49 43V245L34 259Q23 251 23 234V54Q23 37 34 29Z" fill="#8799bd"/>
      <path d="M8 64V224M177 48V240" fill="none" stroke="#566580" stroke-width="9" stroke-linecap="round"/>
      <path d="M11 45V69M11 219V243" stroke="#ebb54c" stroke-width="9"/>
      <path d="M89 94H691V194H89Z" fill="#e9edf6" stroke="#7a89a0" stroke-width="9"/>
      <path d="M205 101V187M381 101V187M661 101V187" stroke="#bec9d8" stroke-width="12"/>
      <path d="M704 62V226" stroke="#52617b" stroke-width="11"/>
      <path d="M704 62V87M704 201V226" stroke="#d67653" stroke-width="11"/>
      ${Array.from(axes,(type,i)=>axle(xs[i],type,i)).join('')}
      ${driveLine}
      <path d="M142 114H181L217 127V161L181 174H142Z" stroke="#465776" stroke-width="4" fill="#abb8ce"/>
      <rect x="65" y="103" width="91" height="82" rx="9" fill="#506280" stroke="#34435b" stroke-width="3"/>
      <path d="M80 112H141M80 176H141" stroke="#a7b6cf" stroke-width="6" stroke-dasharray="8 5"/>
      <path d="M170 121V167M184 125V163M198 132V156" stroke="#677b9c" stroke-width="5"/>
      <path d="M89 144H132M115 131L132 144L115 157" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${showPath?`<g fill="none" stroke="#ffd469" stroke-width="7">
        <path class="wf-flow" d="M137 144H${last}${links.map(x=>`M${x} 144V61M${x} 144V227`).join('')}"/>
        ${links.map(x=>`<path d="M${x-11} 75l11 -14 11 14M${x-11} 213l11 14 11 -14"/>`).join('')}</g>`:''}
    </svg>`;
  }

  function axleText(layout,i) {
    const type=layout.axes[i];
    if(type==='D'){
      if(layout.axes[i+1]==='D')return 'Этот мост называют проходным. Он вращает свои колёса и передаёт часть крутящего момента следующему мосту.';
      if(layout.axes[i-1]==='D')return 'В этот мост вращение приходит от предыдущего через короткий кардан. Его колёса тоже толкают машину.';
      return 'Только этот мост получает вращение от двигателя. Через главную передачу и дифференциал вращение доходит до полуосей и колёс.';
    }
    if(type==='S')return 'При повороте руля колёса этой оси меняют направление. Здесь привод на них не подаётся. На других машинах управляемая ось может быть и ведущей.';
    return 'Привод на эту ось не подаётся. Она принимает часть веса. Дополнительная ось может быть подъёмной (lift axle) или подруливающей. Формула этого не уточняет.';
  }

  function detail(layout,selected) {
    const role=roles[layout.axes[selected]], total=layout.axes.length, drives=driven(layout);
    return `<div class="wf-pick" aria-live="polite">
      <span class="eyebrow">Ось №${selected+1} от кабины</span>
      <h3>${role.ru}</h3><strong lang="en">${role.en}</strong>
      <p>${axleText(layout,selected)}</p></div>
      <div class="wf-count">
        <p><b>${total*2}</b>${count(total)} по 2 позиции</p>
        <p><b>${drives*2}</b>${drives===1?'1 ведущий мост, 2 позиции':'2 ведущих моста по 2 позиции'}</p>
      </div>
      <p>Здесь ${(total+drives)*2} шин. Две шины рядом (спарка) занимают одну позицию.</p>
      <p class="wf-speech" lang="en">${drives===1?'The truck has one drive axle.':'The truck has two drive axles.'}</p>
      <small>У грузовика ${drives===1?'один ведущий мост':'два ведущих моста'}.</small>
      <a href="#course/truck02">Урок об осях и мостах ${Lab.icon('next',15)}</a>`;
  }

  function practice(layout,selected,showPath) {
    const isSixTwo=layout.id==='6x2', feed=layout===pusher;
    const variants = isSixTwo?`<div class="wf-variants">
      <span>Доп. ось</span>
      <button data-wf="tag" aria-pressed="${!feed}">За ведущей</button>
      <button data-wf="pusher" aria-pressed="${feed}">Перед ней</button>
    </div>`:'';
    return `<div class="wf-header">
      <div><h2>Какие оси тянут машину?</h2>
      <p>У оси две колёсные позиции, слева и справа. Первое число в формуле показывает все позиции, второе — сколько из них получают тягу от двигателя.</p></div>
      <button class="btn primary" data-wf="start">Проверить себя ${Lab.icon('next',17)}</button></div>
    <div class="wf-fleet" role="group" aria-label="Выбор колёсной формулы">
      ${layouts.map(l=>`<button data-wf="${l.id}" aria-pressed="${layout.id===l.id}">
        ${profile(l.id===layout.id?layout:l)}<span>${name(l)}</span>
        <small>${count(l.axes.length)} · ${driven(l)===1?'1 ведущая':'2 ведущие'}</small></button>`).join('')}
    </div>
    <div class="wf-main">
      <div class="panel wf-view">
        <div class="wf-view-head"><h3>${name(layout)} · вид сверху</h3>
        <button class="btn light" data-wf="path" aria-pressed="${showPath}">${showPath?'Скрыть путь тяги':'Путь тяги'} ${Lab.icon('next',16)}</button></div>
        ${variants}
        <div class="wf-diagram">${drawing(layout,showPath)}
          ${layout.xs.map((x,i)=>`<button data-wf="axis-${i}" aria-label="Ось ${i+1}. ${roles[layout.axes[i]].ru}" aria-pressed="${selected===i}" style="left:${100*x/720}%"><span>${i+1}</span></button>`).join('')}
        </div>
        ${legend}
        <p class="wf-note">Кабина слева. Выбери ось или её номер.</p>
        ${showPath?`<div class="wf-route"><b>От двигателя к колёсам</b><p>${shaft(layout)} В каждом ведущем мосту момент через главную передачу и дифференциал идёт по полуосям к колёсам.</p></div>`:''}
        ${isSixTwo?`<p class="wf-note">Сравни варианты. Место ведущего моста меняется, формула остаётся прежней. Может ли дополнительная ось подниматься, уточни по документации шасси.</p>${liftViews(layout)}`:''}
      </div>
      <div class="panel wf-detail">${detail(layout,selected)}</div>
    </div>
    <p class="wf-foot">Схемы условные. По формуле можно узнать число осей и ведущих мостов. Их расположение и устройство сверяй со схемой конкретной машины.</p>`;
  }

  function questions() {
    const identify = (layout,reason) => ({
      layout,ask:'Какая колёсная формула на схеме?',answer:name(layout),
      options:layouts.map(name),reason
    });
    return Lab.shuffle([
      identify(pusher,'Три оси дают шесть позиций. Кардан проходит мимо второй оси к третьей. Только две позиции ведущие.'),
      identify(layouts[3],'У четырёх осей восемь позиций. Зелёные мосты №3 и №4 дают четыре ведущие позиции.'),
      {layout:layouts[0],ask:'Мастер спрашивает «Which axle is driven?» Какую ось покажешь?',
        answer:'Вторую',options:['Первую','Вторую','Обе'],
        reason:'Мастер спросил, какая ось ведущая. Кардан идёт к заднему мосту, а передние колёса только поворачивают.'},
      {layout:layouts[2],ask:'Сколько отдельных шин на этом шасси, если считать обе стороны?',
        answer:'10 шин',options:['6 шин','8 шин','10 шин'],
        reason:'Спереди две шины. Дальше две оси со спарками, по четыре шины на каждой. Получается 2 + 4 + 4 = 10. Позиции считаются иначе, их шесть.'},
      {layout:layouts[1],ask:'На этом 6×2 дополнительная ось поднялась. Как записать формулу шасси?',
        answer:'6×2',options:['4×2','6×2','6×4'],
        reason:'Подъём меняет контакт шин с дорогой. Оси остались на месте, привод по-прежнему только у одного моста.'},
      {layout:layouts[2],ask:'По схеме оба задних моста ведущие. Что передаёт вращение от среднего моста к заднему?',
        answer:'Короткий кардан',options:['Правая полуось','Короткий кардан','Рулевая тяга'],
        reason:'Кардан идёт вдоль рамы между мостами. Полуось идёт поперёк к колесу. Рулевая тяга помогает повернуть колёса.'}
    ]).map(q=>({...q,options:Lab.shuffle(q.options)}));
  }

  function challenge(q,index,total,choice) {
    const ready=choice!==null, right=choice===q.answer;
    return `<div class="wf-header"><h2>Задание ${index+1} из ${total}</h2><button class="btn" data-wf="back">К схемам</button></div>
      <div class="wf-main wf-quiz">
      <div class="panel wf-view"><p class="wf-note">Вид сверху · кабина слева</p>${drawing(q.layout)}${legend}</div>
      <div class="panel wf-answers"><h3>${q.ask}</h3>
        <div class="wf-options">${q.options.map((o,i)=>`<button class="btn" data-wf="answer-${i}" ${ready?'disabled':''}
          data-state="${ready&&o===q.answer?'correct':choice===o?'wrong':''}">${o}</button>`).join('')}</div>
        ${ready?`<div role="status"><b>${right?'Верно!':'Верный ответ — '+q.answer+'.'}</b><p>${q.reason}</p></div>
          <button class="btn primary" data-wf="next">${index+1===total?'Итог':'Дальше'} ${Lab.icon('next',16)}</button>`:''}
      </div></div>`;
  }

  function render(box,api) {
    let layout=layouts.find(l=>l.id===api.detail)||layouts[2],selected=layout.axes.indexOf('D'),showPath=false;
    let quiz=null,index=0,correct=0,choice=null;
    box.innerHTML='<section class="wf" aria-label="Колёсные формулы"></section>';
    const host=box.querySelector('.wf');
    function paint(focus='') {
      if(!quiz) host.innerHTML=practice(layout,selected,showPath);
      else if(index<quiz.length) host.innerHTML=challenge(quiz[index],index,quiz.length,choice);
      else host.innerHTML=`<div class="panel wf-result">
        <h2>Верно ${correct} из ${quiz.length}</h2><p>${correct===quiz.length?
        'Зачёт! Теперь попробуй найти ведущие мосты на общей схеме тягача.':
        'Для зачёта нужны все шесть ответов. Разбери путь тяги на схемах и попробуй ещё раз.'}</p>
        <div class="flow-btns"><button class="btn" data-wf="back">К схемам</button>
        <button class="btn primary" data-wf="start">Ещё раз</button>
        ${correct===quiz.length?'<a class="btn light" href="#garage/truck">Схема тягача</a>':''}</div></div>`;
      if(focus)host.querySelector(`[data-wf="${focus}"]`)?.focus({preventScroll:true});
    }
    host.addEventListener('click',event=>{
      const button=event.target.closest('button[data-wf]');
      if(!button||button.disabled)return;
      const action=button.dataset.wf;
      if(action==='start'){
        quiz=questions();index=correct=0;choice=null;
        paint('answer-0');
        host.scrollIntoView({block:'start'});
      }else if(action==='back'){
        quiz=null;paint(layout.id);
      }else if(quiz){
        if(action.startsWith('answer-')&&choice===null){
          const q=quiz[index];
          choice=q.options[Number(action.slice(7))];
          if(choice===q.answer)correct++;
          paint('next');
          host.querySelector('[role="status"]').scrollIntoView({block:'nearest'});
        }else if(action==='next'&&choice!==null){
          choice=null;index++;
          paint(index===quiz.length?'back':'answer-0');
          if(index===quiz.length&&correct===quiz.length)api.pass();
          host.scrollIntoView({block:'start'});
        }
      }else{
        const keepLift=host.querySelector('.wf-lift')?.open;
        if(action.startsWith('axis-'))selected=Number(action.slice(5));
        else if(action==='path')showPath=!showPath;
        else{
          layout=action==='pusher'?pusher:action==='tag'?layouts[1]:layouts.find(l=>l.id===action);
          selected=action==='pusher'?1:action==='tag'?2:layout.axes.indexOf('D');
        }
        paint(action);
        if(keepLift&&layout.id==='6x2')host.querySelector('.wf-lift').open=true;
        if(action.startsWith('axis-'))host.querySelector('.wf-pick').scrollIntoView({block:'nearest'});
      }
    });
    paint();
  }

  window.WheelFormulas={render,print:()=>layouts.map(l=>({name:name(l),svg:drawing(l),description:l.description}))};
})();
