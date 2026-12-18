(() => {
'use strict';
const {esc,icon,modal,route}=Lab;
const {chapters,index,summary,save,state,finished,next,pending,readyForFinal,hasBadge}=Campaign;
const {options,feedback,sentence,header,finish}=Career;
const num=n=>String(n).padStart(2,'0');
const order=j=>'Заявка '+num(j.number);
const label=s=>`<div class="cr-label">${esc(s)}</div>`;
const button=(attr,title,cls='primary')=>`<button class="btn ${cls}" data-${attr}>${esc(title)} ${icon('next',17)}</button>`;
const go=detail=>route('career',detail);
const time=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const stationNames={garage:'Гараж',math:'Измерения и расчёты',a2:'Английский A2',english:'Английский A1',
 workshop:'Диагностика',hydraulics:'Гидростенд',course:'Проверка знаний',damage:'Дефектовка'};
let unsubscribe;
function leave(){
 unsubscribe?.();unsubscribe=null;
}
function panel(j,a){
 const n=a.phase==='brief'?0:a.phase==='radio'?2:1;
 const steps=['С мастером',j.lesson?'Самостоятельно':'Практика','Передача смены'];
 return `${header(order(j)+' · '+chapters[j.chapter].title)}
 <div class="cr-steps">${steps.map((str,i)=>`<span class="${n===i?'current':n>i?'done':''}" ${i===n?'aria-current="step"':''}><i>${n>i?icon('check',16):i+1}</i>${str}</span>`).join('')}</div>`;
}
function illustration(lesson){
 const id=figureFor(lesson),part=id&&atlasItems.find(item=>item.id===id);
 return part?`<figure>${partArt(id)}<figcaption>${esc(part.ru)} · <span lang="en">${esc(part.en)}</span></figcaption></figure>`:'';
}
function side(j,a){
 const first=a.phase==='brief',test=a.phase==='test';
 const note=first?`<p>${esc(j.brief)}</p><div class="cr-brief">${esc(j.explain)}</div>`:
   test?'<p>Ответь на оба вопроса без подсказок. Затем мастер разберёт каждое решение.</p>':
    '<p>Передай короткую фразу напарнику. Если нужно, возьми подсказку и вернись к фразе позже.</p>';
 return `<aside class="cr-note panel"><div class="cr-stamp">${campaignArt(j.chapter)}</div>
 ${label(first?'Поручение':test?'Проверка по теме':'Связь с бригадой')}<h1>${esc(j.title)}</h1>${note}
 ${first&&j.lesson?`<details class="cp-lesson"><summary>Как это работает</summary>${illustration(j.lesson)}<p>${esc(j.lesson.theory)}</p><b>Пример из мастерской</b><p>${esc(j.lesson.example)}</p>
 <a href="${j.href}">Открыть весь урок →</a></details>`:''}</aside>`;
}
function station(root,s,j){
 const host=root.querySelector('.cp-station'),goal=root.querySelector('.cp-goal');
 const mounts={math:renderMath,english:renderEnglish,a2:renderA2,garage:renderGarage,damage:Damage.render,hydraulics:renderHydraulics,workshop:renderWorkshop};
 const update=()=>{
   if(!host.isConnected)return;
   const ok=Campaign.nativePassed(j);
   if(goal.dataset.ok===String(ok))return;
   goal.dataset.ok=String(ok);
   goal.innerHTML=`<div><b>${ok?'Зачёт получен':esc(stationNames[j.section])}</b><p>${ok?'Осталось передать сообщение мастеру.':esc(j.goal)}</p></div>
     ${ok?button('station-next','К рации'):''}`;
   if(ok)goal.querySelector('[data-station-next]').onclick=()=>{
     if(!Campaign.nativePassed(j))return update();
     leave();
     window.stopLabMotion?.();
     window.speechSynthesis?.cancel();
     s.active.phase='radio';save(s);mission(root,s);
   };
 };
 const listener=e=>{if(e.detail!=='times')update()};
 window.addEventListener('mlprogress',listener);
 unsubscribe=()=>window.removeEventListener('mlprogress',listener);
 mounts[j.section](host,j.key);update();
}
function brief(box,s,j,draw){
 const a=s.active,q=j.practice;
 if(a.pick===null){
   box.innerHTML=options(q);
   box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
     if(!b.isConnected)return;
     a.pick=Number(b.dataset.choice);
     if(a.pick!==0)a.help=true;
     save(s);draw();
   });
   return;
 }
 const ok=a.pick===0;
 box.innerHTML=`<h2>${esc(q.q)}</h2><p>Твой ответ · ${esc(q.options[a.pick])}</p>
 ${feedback(ok,q.why)}${button('cr-next',!ok?'Попробовать ещё раз':j.lesson?'Решить самому':'К практике')}`;
 box.querySelector('[data-cr-next]').onclick=()=>{
   a.pick=null;
   if(ok)a.phase=j.lesson?'test':'bench';
   save(s);draw();
 };
 box.querySelector('.cr-feedback').scrollIntoView({block:'nearest'});
}
function exam(box,s,j,draw){
 const a=s.active,quiz=j.lesson.quiz,k=a.answers.length;
 if(k<quiz.length){
   box.innerHTML=label('Вопрос '+(k+1)+' из '+quiz.length)+options(quiz[k]);
   box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
     if(!b.isConnected)return;
     a.answers.push(+b.dataset.choice);
     if(a.answers.length===quiz.length){
       const passed=quiz.every((q,n)=>q.correct===a.answers[n]);
       if(!passed)a.help=true;
       if(!hasBadge(s,j))scoreLesson(j.lesson,a.answers);
     }
     save(s);draw();
   });
   return;
 }
 const passed=quiz.every((q,n)=>q.correct===a.answers[n]);
 box.innerHTML=`<h2>${passed?'Оба решения верны':'Разбор с мастером'}</h2>`+quiz.map((q,i)=>
   `<b>${esc(q.q)}</b>${feedback(q.correct===a.answers[i],q.options[q.correct]+'. '+q.why)}`).join('')+
   button('cr-next',passed?'К рации':'Решить заново');
 box.querySelector('[data-cr-next]').onclick=()=>{
   if(passed)a.phase='radio';
   a.answers=[];save(s);draw();
 };
}
function mission(root,s){
 const j=next(s);
 if(!s.active&&!Campaign.begin(s,j))return home(root,s);
 const a=s.active;
 function draw(){
   window.scrollTo(0,0);
   const backToShelf=hasBadge(s,j)?'<button class="cr-back" data-abort>Выйти из повторной тренировки</button>':'';
   root.innerHTML=panel(j,a)+(a.phase==='bench'?
     `<h1 class="cr-trial-heading">${esc(j.title)}</h1><div class="cp-goal" aria-live="polite"></div><div class="cp-station"></div>`:
     `<div class="cr-work">${side(j,a)}<div class="panel cr-task"></div></div>`)+backToShelf;
   const abort=root.querySelector('[data-abort]');
   if(abort)abort.onclick=()=>{s.active=null;save(s);go('')};
   if(a.phase==='bench')return station(root,s,j);
   const box=root.querySelector('.cr-task');
   if(a.phase==='brief')return brief(box,s,j,draw);
   if(a.phase==='test')return exam(box,s,j,draw);
   sentence(box,j,s,save,Campaign.complete,()=>finish('receipt'));
 }
 draw();
}
function trial(root,s,n=s.cleared){
 root.innerHTML=header('Итоговое дело · '+num(n+1)+' / 20')+'<div class="cp-final"></div>';
 CampaignFinals.render(root.querySelector('.cp-final'),chapters[n].final,()=>{
   if(n<s.cleared)return Career.replayDone(root);
   if(root.isConnected&&Campaign.claim(n))finish('prize');
 });
}
function recall(root,s){
 const queue=Campaign.due(s),id=queue[0];
 if(!id)return home(root,s);
 const j=index.get(id),r=s.cards[id],q=r.reviews%2?j.trial:j.recall;
 root.innerHTML=header('Повтор по памяти · осталось '+queue.length)+
   `<section class="cr-review cr-task panel"><h1>${esc(j.title)}</h1>${options(q)}</section>`;
 const box=root.querySelector('.cr-review');
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   const k=+b.dataset.choice;
   if(!b.isConnected||!Campaign.recall(s,id,k===0))return;
   const more=Campaign.due(s).length;
   box.innerHTML=`<h2>${esc(q.q)}</h2>${feedback(!k,q.options[0]+'. '+q.why)}
     <div class="cr-phrase"><strong lang="en">${esc(j.en)}</strong><p>${esc(j.ru)}</p></div>
     <p class="muted fine">Следующий повтор · ${time(r.due)}</p>
     ${button('cr-next',more?'Ещё один случай':'Вернуться в карьеру')}`;
   box.querySelector('[data-cr-next]').onclick=()=>go(more?'recall':'');
 });
}

function render(root,where){
 const s=state();
 root.classList.add('cp-root');
 if(where==='mission'&&next(s))return mission(root,s);
 if(where==='final'&&readyForFinal(s))return trial(root,s);
 const replay=/^replay-([0-9]{1,2})$/.exec(where);
 if(replay&&+replay[1]<s.cleared)return trial(root,s,+replay[1]);
 if(where==='recall'&&Campaign.due(s).length)return recall(root,s);
 if(where==='receipt'&&s.last&&!s.active)return receipt(root,s);
 if(where==='prize'&&s.cleared)return prize(root,s);
 home(root,s);
}
Object.assign(Campaign,{render,leave,refresh});

function refresh(){
 const box=document.querySelector('[data-cp-memory]');
 if(box&&!document.hidden)reminders(box,state());
}
function reminders(box,s){
 const basic=Career.state(),queue=Career.due(basic),cards=Campaign.due(s);
 const current=JSON.stringify([queue.length,cards.length]);
 if(box.dataset.cpMemory===current)return;
 box.dataset.cpMemory=current;
 const n=queue.length+cards.length;
 const times=[...basic.jobs,...Object.values(s.cards)].filter(r=>r.due).map(r=>r.due);
 if(!times.length)return;
 box.innerHTML=`<div class="cr-memory ${n?'ready':''}">${icon(n?'clock':'star',21)}<div>
 <b>${n?'Вспомни без подсказок · '+n:'Следующий повтор · '+time(Math.min(...times))}</b>
 <p>Закреплено после перерыва от суток · ${Career.summary(basic).remembered+summary().remembered}</p></div>
 ${n?button('repeat','Вспомнить',''):''}</div>`;
 if(n)box.querySelector('button').onclick=()=>go(queue.length?'review':'recall');
}
function home(root,s){
 const j=next(s),n=s.cleared;
 root.innerHTML=`<div class="cr-row cr-top"><h1>Карьера механика</h1><button class="text-link" data-shelf>${icon('case',17)} Моя коллекция</button></div>
 ${finished(s)&&!j?end(s):hero(s,j)}
 <div data-cp-memory></div>
 ${finished(s)&&!j?'':track(s,j?.chapter??n)}
 <button class="cr-info cp-map-link" data-map>${icon('levels',17)} Карта карьеры</button>${Orientation.link()}${Pro.link()}`;
 root.querySelector('[data-shelf]').onclick=()=>collection();
 root.querySelector('[data-map]').onclick=()=>collection(true);
 reminders(root.querySelector('[data-cp-memory]'),s);
 const start=root.querySelector('[data-cr-start]');
 if(start)start.onclick=()=>go(j?'mission':'final');
 bind(root);
}
function hero(s,j){
 const n=j?.chapter??s.cleared,c=chapters[n],count=c.jobs.filter(x=>hasBadge(s,x)).length;
 return `<div class="cp-rank"><span>Глава ${num(n+1)} / ${chapters.length} · ${esc(c.title)}</span>
 <span>${count} из ${c.jobs.length} заявок</span></div>
 <div class="cp-bars">${c.jobs.map(x=>`<i class="${hasBadge(s,x)?'won':j===x?'active':''}"></i>`).join('')}</div>
 <section class="cr-hero cp-hero" data-tone="${n%4}">
 <div class="cr-copybox"><div class="cr-badge">${j?order(j)+' / '+(12+index.size):'Итоговое дело'}<i></i>${j?esc(stationNames[j.section]):'Испытание главы'}</div>
 <h2>${esc(j?.title||c.final.title)}</h2><p>${esc(j?.brief||c.final.brief)}</p>
 <div class="cr-play">${button('cr-start',s.active?'Продолжить заявку':j?'Принять заявку':'Начать испытание','cr-primary')}</div></div>
 <div class="cr-machine"><div class="cr-blueprint"></div>${campaignArt(n)}
 <span class="cr-blue-label">${n<s.cleared?'В коллекции':'Награда главы'} · ${esc(c.tool[0])}</span></div></section>`;
}
function track(s,n){
 const c=chapters[n],j=next(s);
 return `<section class="cr-bench"><div class="cr-row"><h2>Путь к испытанию</h2>
 <button class="text-link" data-tool="${n}">${icon('case',17)} ${esc(c.tool[0])}</button></div>
 <div class="cp-track">${c.jobs.map(x=>`<button data-job="${x.id}" class="${hasBadge(s,x)?'done':x===j?'current':''}" ${x===j?'aria-current="step"':''}>
 <i>${hasBadge(s,x)?icon(s.cards[x.id].level>=2?'star':'check',15):x===j?icon('flag',15):icon('lock',13)}</i>
 ${num(x.pos+1)}</button>`).join('')}
 <button data-tool="${n}" class="cp-finish ${n<s.cleared?'done':''}">${icon('flag',16)} Финал</button></div></section>`;
}
function bind(container){
 container.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>card(index.get(b.dataset.job)));
 container.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>tool(Number(b.dataset.tool)));
}
function card(j){
 const s=state(),r=s.cards[j.id],isNext=next(s)===j;
 const body=modal(j.title,`<div class="cp-card">${label(order(j)+' · '+chapters[j.chapter].title)}
 <p>${esc(j.brief)}</p>
 ${r?`<p>${esc(j.explain)}</p>${message(j)}
 <p class="muted fine">${r.legacy?'Уже пройдено в мастерской. Можно сыграть заявку полностью.':r.due<=Date.now()?'Пора вспомнить без подсказок.':'Повтор · '+time(r.due)}</p>
 <div class="flow-btns">${!s.active||isNext?button('redo',isNext?'Продолжить':'Сыграть ещё раз'):''}<a class="btn" href="${j.href}">${esc(stationNames[j.section])} ${icon('out',16)}</a></div>`:
 isNext?button('redo',s.active?'Продолжить':'Принять заявку'):'<p class="muted">Сначала закрой предыдущие заявки этой главы.</p>'}</div>`);
 const redo=body.querySelector('[data-redo]');
 if(redo)redo.onclick=()=>{
   if(!s.active&&!Campaign.begin(s,j))return;
   go('mission');
 };
}
function message(j){
 return `<div class="cr-phrase"><strong lang="en">${esc(j.en)}</strong><p>${esc(j.ru)}</p></div>`;
}
function tool(n){
 const s=state(),c=chapters[n],won=n<s.cleared;
 const body=modal(c.tool[0],`<div class="cr-tool"><div class="cr-medal">${campaignArt(n)}</div><div>
 ${label((won?'Получено':'Награда')+' · '+c.title)}<p>${esc(c.tool[1])}</p>
 <h3>${esc(c.final.title)}</h3><p>${won?'Испытание пройдено.':n===s.cleared?'Закрой все заявки главы и реши итоговое дело.':'Пройди предыдущие главы, чтобы добраться до этого испытания.'}</p>
 ${won?button('trial','Повторить испытание'):n===s.cleared&&readyForFinal(s)?button('trial','Начать испытание'):''}
 <button class="cr-back" data-shelf>${icon('back',16)} Коллекция</button></div></div>`);
 body.querySelector('[data-shelf]').onclick=()=>collection();
 const play=body.querySelector('[data-trial]');if(play)play.onclick=()=>go(won?'replay-'+n:'final');
}
function collection(map=false){
 const s=state();
 const body=modal(map?'Карта карьеры':'Моя коллекция',`<div class="cr-row"><button class="text-link" data-intro>Первые 12 предметов</button>
 <button class="text-link" data-switch>${map?'Показать предметы':'Показать заявки'} ${icon('next',15)}</button></div>
 <p class="cp-count">Заявки · ${12+summary().won} из ${12+index.size}　Предметы · ${12+s.cleared} из ${12+chapters.length}</p>
 ${map?chapters.map((c,n)=>`<details class="cp-chapter" ${n===s.cleared?'open':''} ${n>s.cleared?'inert':''}><summary>${num(n+1)} · ${esc(c.title)} ${n<s.cleared?'✓':n>s.cleared?'· Закрыто':''}</summary>
 ${n<=s.cleared?c.jobs.map(j=>`<button data-job="${j.id}">${icon(hasBadge(s,j)?'check':next(s)===j?'flag':'lock',16)} ${esc(j.title)}</button>`).join(''):''}</details>`).join(''):
 `<div class="cp-tools">${chapters.map((c,n)=>`<button data-tool="${n}" class="cr-slot ${n<s.cleared?'earned':n===s.cleared?'current':'locked'}"><span class="cr-item">${campaignArt(n)}</span><span><b>${esc(c.tool[0])}</b><small>${n<s.cleared?'Получено':n===s.cleared?'В работе':'Глава '+(n+1)}</small></span></button>`).join('')}</div>`}`);
 body.querySelector('[data-intro]').onclick=Career.collection;
 body.querySelector('[data-switch]').onclick=()=>collection(!map);bind(body);
}
function receipt(root,s){
 const j=index.get(s.last),r=s.cards[s.last],n=s.cleared,trial=readyForFinal(s);
 root.innerHTML=`${header(order(j)+' закрыта')}
 <div class="cr-win panel"><div class="cp-seal">${icon('check',32)}</div>
 ${label('Карточка в коллекции · '+summary().won+' / '+index.size)}
 <h1>${esc(j.title)}</h1>${message(j)}
 <p class="muted fine">${r.due<=Date.now()?'Пора повторить':'Повтор по памяти · '+time(r.due)}</p>
 <h2>${esc(finished(s)?'Вся карьера пройдена':trial?'Открыто дело «'+chapters[n].final.title+'»':'Дальше · '+pending(s).title)}</h2>
 <div class="flow-btns">${button('cr-start',finished(s)?'К итогам':trial?'Начать испытание':'Следующая заявка')}
 <button class="btn" data-job="${j.id}">Карточка заявки</button></div></div>`;
 bind(root);
 root.querySelector('[data-cr-start]').onclick=()=>go(finished(s)?'':trial?'final':'mission');
}
function prize(root,s){
 const n=s.cleared-1,c=chapters[n];
 root.innerHTML=`${header('Испытание пройдено')}
 <section class="cr-win panel"><div class="cr-medal">${campaignArt(n)}</div>
 ${label('Предмет получен · '+(12+s.cleared)+' / '+(12+chapters.length))}
 <h1>${esc(c.tool[0])}</h1><p>${esc(c.tool[1])}</p>
 <h2>${esc(finished(s)?'Все главы пройдены':'Открыта глава «'+chapters[n+1].title+'»')}</h2>
 ${button('cr-next',finished(s)?'Подвести итоги':'К следующей главе')}</section>`;
 root.querySelector('[data-cr-next]').onclick=()=>go('');
}
function end(s){
 return `<section class="cr-win panel cp-complete"><div class="cr-prizes">${[3,7,19].map(n=>campaignArt(n)).join('')}</div>
 ${label('Карьера пройдена')}<h2>Все ${index.size+12} заявок закрыты</h2>
 <p>Ты прошёл ${4+s.cleared} испытания. Проверь, что осталось в памяти, или открой коллекцию и переиграй любую заявку.</p>
 <p class="muted fine">Учебный результат не даёт допуска к работе на технике.</p>
 <div class="flow-btns"><a href="#career/pro" class="btn primary">Перейти в практикум</a><a href="#workshop/exam" class="btn">Новая диагностика</a><a class="btn" href="#progress">Мои результаты</a></div></section>`;
}
})();
