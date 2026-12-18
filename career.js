(() => {
'use strict';
const {esc,icon,shuffle,modal,route}=Lab;
const {jobs,chapters,stage,state,save,summary,due,path}=Career;
const art=j=>careerArt(j.id);
const two=n=>String(n).padStart(2,'0');
const go=detail=>route('career',detail);
const label=txt=>`<div class="cr-label">${esc(txt)}</div>`;
const back=`<a class="cr-back" href="#career">${icon('back',17)} К карьере</a>`;
const time=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const button=(action,txt,style='primary')=>`<button type="button" class="btn ${style}" data-cr-${action}>${esc(txt)} ${icon('next',17)}</button>`;
const nextTitle=s=>stage(s)==='path'?'Открыть маршрут':stage(s)==='challenge'?'Начать испытание':s.active?'Продолжить заявку':'Принять заявку';
const nextAction=s=>go(stage(s)==='path'?'':stage(s));
const currentChapter=s=>Math.min(chapters.length-1,s.bays);
const slot=(s,i)=>i<s.jobs.length?'earned':i===s.jobs.length&&stage(s)==='job'?'current':'locked';
const notes=['Подход к машине, скрытая энергия и подбор головки.','Чтение шкалы, размер пальца и зазор во втулке.','Подшипники, шестерни и подача воздуха в дизель.','Давление масла, путь потока и скорость цилиндра.'];
function strip(s){
 return `<div class="cr-strip" aria-label="Главы">${chapters.map((c,i)=>`<span class="${s.bays===i?'current':s.bays>i?'done':''}" ${s.bays===i?'aria-current="step"':''}><i>${s.bays>i?icon('check',15):s.bays<i?icon('lock',14):two(i+1)}</i>${esc(c)}</span>`).join('')}</div>`;
}
function bits(s,i){
 const j=jobs[i],r=s.jobs[i],status=slot(s,i);
 const desc=r?r.level>=2?'Вспомнил сам':r.due<=Date.now()?'Время повторить':'В коллекции':status==='current'?'За эту заявку':'После заявки '+(i+1);
 return `<button class="cr-slot ${status}" data-tool="${i}"><span class="cr-item">${art(j)}</span>
 <span><b>${esc(j.reward[0])}</b><small>${icon(!r?status==='current'?'flag':'lock':r.level>=2?'star':'check',14)} ${desc}</small></span></button>`;
}
function kit(s){
 const i=currentChapter(s);
 return `<section class="cr-bench"><div class="cr-row"><h2>Твой верстак</h2><button class="text-link" data-collection>${icon('case',17)} Коллекция · ${s.jobs.length} / ${jobs.length}</button></div>
 <div class="cr-shelf">${jobs.slice(i*3,i*3+3).map((_,k)=>bits(s,i*3+k)).join('')}
 <div class="cr-final ${s.bays>i?'complete':''}">${icon(s.bays>i?'check':stage(s)==='challenge'?'flag':'lock',20)}
 <div><small>${s.bays>i?'Пройдено':stage(s)==='challenge'?'Испытание открыто':'Испытание за 3 заявки'}</small><b>${esc(CareerTrials.names[i])}</b></div></div></div></section>`;
}
function collection(){
 const s=state();
 const body=modal('Коллекция',`<p>${summary(s).remembered} из ${jobs.length} тем удалось вспомнить после перерыва от суток. Выбери предмет, чтобы узнать, когда он нужен.</p>
 ${chapters.map((c,k)=>`<section class="cr-group"><h3>${esc(c)}</h3>
 ${k<s.bays?`<button class="text-link" data-intro-replay="${k}">Повторить испытание «${esc(CareerTrials.names[k])}»</button>`:''}
 <div class="cr-shelf">${jobs.slice(3*k,3*k+3).map((_,i)=>bits(s,i+k*3)).join('')}</div></section>`).join('')}`);
 bindKit(body);
 body.querySelectorAll('[data-intro-replay]').forEach(b=>b.onclick=()=>go('replay-intro-'+b.dataset.introReplay));
}
function detail(i){
 const s=state(),j=jobs[i],r=s.jobs[i],[name,what,action,href]=j.reward;
 const body=modal(name,`<div class="cr-tool">
 <div class="cr-medal">${art(j)}</div><div>${label(r?'Заявка '+two(i+1)+' закрыта':'Заявка '+two(i+1)+' · '+chapters[Math.floor(i/3)])}
 <h3>${esc(j.title)}</h3><p>${esc(what)}</p>
 ${r?`<p class="cr-english" lang="en">${esc(j.en)}</p><p>${esc(j.ru)}</p>
 <p class="muted fine">${r.due<=Date.now()?'Пора вспомнить без подсказок.':'Следующий повтор · '+time(r.due)}</p>
 <div class="flow-btns"><a href="${href}" class="btn primary">${esc(action)} ${icon('out',16)}</a>
 <button class="btn" data-rehearse>Разминка</button></div>`:`<p class="muted">${slot(s,i)==='current'?'Заверши текущую заявку, чтобы получить предмет.':'Закрой заявку «'+esc(j.title)+'», когда дойдёшь до неё.'}</p>`}
 <button data-collection class="cr-back">${icon('back',16)} Вся коллекция</button></div></div>`);
 body.querySelector('[data-collection]').onclick=collection;
 if(r)body.querySelector('[data-rehearse]').onclick=()=>{
   const test=j.trial;
   const box=modal('Разминка без зачёта',`<p>Срок повторения останется прежним.</p>${options(test)}<div role="status"></div>`);
   box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
     const k=+b.dataset.choice;
     box.querySelector('[role=status]').innerHTML=feedback(k===0,test.why[k]);
   });
 };
}
function bindKit(box){
 box.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>detail(+b.dataset.tool));
 const all=box.querySelector('[data-collection]');if(all)all.onclick=collection;
}
function intro(s){
 const k=currentChapter(s),n=s.jobs.length,j=jobs[n],trial=stage(s)==='challenge',active=s.active;
 const title=trial?CareerTrials.names[k]:j.title;
 const blurb=trial?['Собери по порядку безопасные действия и подбери инструмент для учебного крепежа.','Прочитай два размера на чертеже, найди зазор и сравни с учебным допуском.','По настоящей фотографии найди повреждённый зуб шестерни.','Сравни два потока и объясни, какой из одинаковых цилиндров движется быстрее.'][k]:j.brief;
 const picture=!trial&&n===0?loaderDrawing():trial?jobs.slice(k*3,k*3+3).map(art).join(''):art(j);
 return `<div class="cr-row cr-top"><h1>${n===0?'Первая смена':'Карьера механика'}</h1>
 <button class="cr-info" data-rules>${icon('guide',17)} Как играть</button></div>
 ${strip(s)}
 <section class="cr-hero">
 <div class="cr-copybox"><div class="cr-badge">${trial?icon('flag',15)+' Испытание главы':'Заявка '+two(n+1)+' / 12'}<i></i>${trial?'Практика':active?'Шаг '+(active.step+1)+' из 3':'3 шага'}</div>
 <h2>${esc(title)}</h2><p>${esc(blurb)}</p>
 <div class="cr-play">${button('start',nextTitle(s),'cr-primary')}</div></div>
 <div class="cr-machine ${trial?'cr-bundle':!n?'cr-vehicle':''}"><div class="cr-blueprint"></div>${picture}
 <span class="cr-blue-label">${esc(trial?chapters[k]:j.machine)}</span></div>
 </section>`;
}
function rules(){
 modal('Как играть',`<div class="cr-rules">
 <h3>1. Прими одну заявку</h3><p>Мастер даст короткое объяснение. Выбери действие и узнай, к чему оно приведёт.</p>
 <h3>2. Реши похожий случай сам</h3><p>Обстоятельства изменятся. Объясни своё решение вслух, потом выбери вариант. В конце собери короткую фразу на английском. Ошибки можно исправить.</p>
 <h3>3. Собери верстак</h3><p>Каждое дело приносит предмет. Нажми на него, чтобы перейти к связанной тренировке. После трёх заявок пройди испытание и открой новую главу.</p>
 <h3>4. Вспомни через время</h3><p>С подсказкой или ошибкой тема вернётся через 10 минут. При успехе интервалы растут до 1, 3, 7, 14 и 30 дней. Звезда означает, что ты ответил верно после перерыва от суток. Предметы за ошибку не пропадают.</p>
 <p>После четырёх испытаний откроются ещё 20 глав с заявками, проверками на стендах и новыми предметами. Зачёты уроков и упражнений сохраняются. Свободный режим и помощь на смене доступны сразу.</p>
 <p class="muted fine">Это учебные задачи. Для работы на машине нужны допуск, наставник и руководство изготовителя.</p></div>`);
}
function memory(s){
 const queue=due(s),r=queue[0]||s.jobs.slice().sort((a,b)=>a.due-b.due)[0];
 if(!r)return '';
 return `<div class="cr-memory ${queue.length?'ready':''}">${icon(queue.length?'clock':'star',21)}
 <div><b>${queue.length?'Повтор по памяти · '+queue.length:'Следующий повтор · '+time(r.due)}</b>
 <p>${queue.length?'Один короткий случай без конспекта. Можно продолжить и вернуться позже.':'До повтора можно брать следующие задания.'}</p></div>
 ${queue.length?button('review','Вспомнить',''):''}</div>`;
}
function home(root,s){
 root.dataset.reminders=due(s).length;
 root.innerHTML=intro(s)+memory(s)+kit(s)+Orientation.link()+Pro.link();
 bindKit(root);
 const start=root.querySelector('[data-cr-start]');
 if(start)start.onclick=()=>nextAction(s);
 const help=root.querySelector('[data-rules]');if(help)help.onclick=rules;
 const recall=root.querySelector('[data-cr-review]');if(recall)recall.onclick=()=>go('review');
}

function options(q){
 return `<h2>${esc(q.q)}</h2><div class="cr-options">${shuffle([0,1,2]).map((k,i)=>`<button data-choice="${k}"><i>${i+1}</i>${esc(q.options[k])}</button>`).join('')}</div>`;
}
function feedback(ok,msg){
 return `<div class="cr-feedback ${ok?'correct':''}" role="status"><strong>${ok?'Верно':'Что упустили'}</strong><p>${esc(msg)}</p></div>`;
}
function header(text){
 return `<div class="cr-row cr-top">${back}${label(text)}</div>`;
}
const structure=[
 'Начни с The operator. Для отрицания в прошлом поставь did not, затем глагол без окончания. Мы знаем, что ответа не было. Видел ли тебя машинист, пока неизвестно.',
 'Начни с предмета. После can («может») ставь действие без to.',
 'Сначала кто, потом что нужно. Перед одним предметом поставь a.',
 'О каком пальце речь? Потом is («есть»), затем сравнение.',
 'Просьба начинается с действия. Outside уточняет, какой именно диаметр.',
 'Что измерили? Затем is и оценка размера. Too означает «слишком».',
 'Кто выполняет действие? → что делает? → что уменьшает?',
 'Сначала какая шестерня, затем как она вращается. Slowly поставь в конце.',
 'Сначала попроси проверить, затем назови предмет. Air уточняет тип фильтра.',
 'Уровень масла — oil level. Соедини его с описанием через is.',
 'Что возвращается? → действие → куда? Перед направлением поставь to.',
 'Расход — flow rate. Сначала назови параметр, затем поставь is и дай оценку.'
];
function sentence(box,j,s,store=save,submitOrder=Career.complete,done=()=>finish('earned')){
 const a=s.active,picked=a.words,indices=j.words.map((_,i)=>i);
 const bank=shuffle(indices);
 if(bank.every((v,i)=>v===i))bank.push(bank.shift());
 box.innerHTML=`${label('Передай мастеру · English')}<h2>${esc(j.ru)}</h2>
 <p>Собери фразу по словам. Нажми на выбранное слово, чтобы убрать его.</p>
 <div class="cr-line" aria-live="polite" lang="en"></div>
 <div class="cr-bank" lang="en">${bank.map(i=>`<button type="button" data-word="${i}">${esc(j.words[i])}</button>`).join('')}</div>
 <div class="cr-tips" role="status"></div>
 <div class="flow-btns">${button('submit','Передать мастеру')}<button class="cr-info" data-hint>${icon('guide',16)} Как построить фразу</button></div>`;
 const line=box.querySelector('.cr-line'),tip=box.querySelector('.cr-tips'),submit=box.querySelector('[data-cr-submit]');
 function redraw(){
   store(s);
   line.innerHTML=picked.map((v,i)=>`<button data-remove="${i}" aria-label="Убрать ${esc(j.words[v])}">${esc(j.words[v])}</button>`).join('')+(picked.length===indices.length?j.en.slice(-1):'');
   line.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{picked.splice(+b.dataset.remove,1);redraw()});
   box.querySelectorAll('[data-word]').forEach(b=>b.disabled=picked.includes(+b.dataset.word));
   submit.disabled=picked.length!==indices.length;
 }
 box.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{picked.push(+b.dataset.word);redraw()});
 const hint=()=>{
   a.help=true;store(s);
   tip.textContent=j.hint||structure[s.jobs.length];
 };
 box.querySelector('[data-hint]').onclick=hint;
 submit.onclick=()=>{
   if(submitOrder(s))return done();
   const k=picked.findIndex((v,i)=>j.words[v]!==j.words[i]);
   picked.splice(k);
   hint();
   tip.textContent+=' Попробуй со слова «'+j.words[k]+'». Верную часть оставили.';
   redraw();
 };
 redraw();
}
// Replace completed work in the history so Back cannot start a fresh job.
function finish(where){
 location.replace('#career/'+where);
}
function job(root,s){
 const j=jobs[s.jobs.length];
 if(!s.active){s.active={step:0,pick:null,help:false,words:[]};save(s)}
 const a=s.active;
 function draw(){
   const t=a.step,answered=a.pick!==null;
   root.innerHTML=`${header('Заявка '+two(s.jobs.length+1)+' · '+j.machine)}
   <div class="cr-steps">${['С мастером','Самостоятельно','Передача смены'].map((str,i)=>`<span class="${t===i?'current':t>i?'done':''}"><i>${t>i?icon('check',16):i+1}</i>${str}</span>`).join('')}</div>
   <div class="cr-work">
   <div class="cr-note panel"><div class="cr-stamp">${art(j)}</div>
   ${label(t===0?'Слово мастера':t===1?'Новый случай':'По рации')}
   <h1>${esc(j.title)}</h1>
   ${t===0?`<p>${esc(j.brief)}</p><div class="cr-brief">${esc(j.explain)}</div>`:
   t===1?'<p>Условия изменились. Сначала объясни вслух, что нужно выяснить, затем выбери ответ.</p>':'<p>Теперь потренируй фразу для работы. Можно взять подсказку и повторить позже.</p>'}</div>
   <section class="cr-task panel"></section></div>`;
   const box=root.querySelector('.cr-task');
   if(!t)careerLab(root.querySelector('.cr-note'),j.id);
   if(t===2)return sentence(box,j,s);
   const q=t?j.trial:j.practice;
   if(answered){
     const ok=a.pick===0;
     box.innerHTML=`<h2>${esc(q.q)}</h2><p>Твой ответ · ${esc(q.options[a.pick])}</p>${feedback(ok,q.why[a.pick])}
       ${button('next',!ok?'Попробовать ещё раз':t?'К английской фразе':'Решить самому')}`;
     box.querySelector('[data-cr-next]').onclick=()=>{
       if(!box.isConnected)return;
       if(ok)a.step++;
       a.pick=null;save(s);draw();window.scrollTo(0,0);
     };
     box.querySelector('[data-cr-next]').focus({preventScroll:true});
     box.querySelector('.cr-feedback').scrollIntoView({block:'nearest'});
   }else{
     box.innerHTML=options(q)+(t?'':`<button class="cr-info" data-hint>${icon('guide',16)} Нужен намёк</button><p role="status" class="cr-tips"></p>`);
     if(!t)box.querySelector('[data-hint]').onclick=()=>{
       a.help=true;save(s);box.querySelector('.cr-tips').textContent=j.hint;
     };
     box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
       if(!b.isConnected)return;
       a.pick=+b.dataset.choice;if(a.pick!==0)a.help=true;
       save(s);draw();
     });
   }
 }
 draw();
}
function earned(root,s){
 const r=s.jobs.at(-1),j=jobs[s.jobs.length-1],trial=stage(s)==='challenge';
 root.innerHTML=`${header('Заявка '+two(s.jobs.length)+' закрыта')}
 <section class="panel cr-win">
 <div class="cr-medal">${art(j)}</div>${label('Новый предмет · '+s.jobs.length+' из '+jobs.length)}
 <h1>${esc(j.reward[0])}</h1><p>${esc(j.reward[1])}</p>
 <div class="cr-phrase"><strong lang="en">${esc(j.en)}</strong><p>${esc(j.ru)}</p></div>
 <p class="fine muted">${r.due>Date.now()?'Повтор по памяти · '+time(r.due):'Повтор доступен в карьере'}</p>
 <h2>${esc(trial?'Открыто испытание «'+CareerTrials.names[s.bays]+'»':'Дальше · '+jobs[s.jobs.length].title)}</h2>
 <div class="flow-btns">${button('start',trial?'Начать испытание':'Следующая заявка')}<button class="btn" data-tool="${s.jobs.length-1}">Осмотреть предмет</button></div></section>`;
 bindKit(root);root.querySelector('[data-cr-start]').onclick=()=>nextAction(s);
}
function review(root,s){
 const queue=due(s),r=queue[0],q=Career.practice(r);
 root.innerHTML=`${header('Повтор по памяти · осталось '+queue.length)}
 <div class="panel cr-task cr-review"><h1>Вспомни без подсказки</h1>${options(q)}</div>`;
 const box=root.querySelector('.cr-review');
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   const k=+b.dataset.choice;
   if(!b.isConnected||!Career.review(s,r,k===0))return;
   const more=due(s).length;
   box.innerHTML=`<h2>${esc(q.q)}</h2>${feedback(k===0,q.why[k])}
   ${k!==0?`<p>Верный ответ · ${esc(q.options[0])}</p><p>${esc(q.why[0])}</p>`:''}
   <p class="muted">${!k&&r.level>=2?'★ Вспомнил после перерыва. ':''}Следующий повтор · ${time(r.due)}</p>
   ${button('next',more?'Ещё один случай':'Вернуться в карьеру')}`;
   box.querySelector('[data-cr-next]').onclick=()=>go(more?'review':'');
 });
}
function replayDone(root){
 root.innerHTML=header('Повтор испытания')+`<section class="cr-win panel">
 ${icon('check',36)}<h1>Испытание пройдено ещё раз</h1>
 <p>Награда уже в коллекции. Текущая заявка и сроки повторения сохранились.</p>
 <a href="#career" class="btn primary">Вернуться в карьеру</a></section>`;
 window.scrollTo(0,0);
}
function trial(root,s,n=s.bays){
 root.innerHTML=header('Испытание '+(n+1)+' / 4')+`<h1 class="cr-trial-heading">${esc(CareerTrials.names[n])}</h1><div class="cr-trial"></div>`;
 CareerTrials.render(root.querySelector('.cr-trial'),n,()=>{
   if(n<s.bays)return replayDone(root);
   const fresh=state();
   if(!root.isConnected||stage(fresh)!=='challenge'||fresh.bays!==n)return;
   fresh.bays++;
   save(fresh);finish('unlocked');
 });
}
function unlocked(root,s){
 const n=s.bays,full=n===chapters.length;
 root.innerHTML=`${header('Испытание пройдено')}
 <section class="panel cr-win"><div class="cr-prizes">${jobs.slice((n-1)*3,n*3).map(art).join('')}</div>
 ${label('Пройдено глав · '+n+' / 4')}<h1>${esc(chapters[n-1])} ✓</h1>
 <h2>${esc(full?'Открыт полный маршрут':'Открыта глава «'+chapters[n]+'»')}</h2>
 <p>${full?'Впереди 20 глав. Бери заявки, решай дела в конце каждой главы и собирай оборудование. Пройденные раньше уроки и упражнения зачтём.':esc(notes[n])}</p>
 ${button('next',full?'Взять новую смену':'Перейти к новой главе')}</section>`;
 root.querySelector('[data-cr-next]').onclick=()=>go('');
}
function render(root,where){
 const s=state(),at=stage(s);
 root.classList.add('cr-root');
 if(where==='pro'||where?.startsWith('pro-'))return Pro.render(root,where);
 if(where==='job'&&at==='job')return job(root,s);
 if(where==='earned'&&s.jobs.length>s.bays*3&&!s.active)return earned(root,s);
 if(where==='challenge'&&at==='challenge')return trial(root,s);
 const replay=/^replay-intro-([0-3])$/.exec(where);
 if(replay&&+replay[1]<s.bays)return trial(root,s,+replay[1]);
 if(where==='unlocked'&&s.bays)return unlocked(root,s);
 if(where==='review'&&due(s).length)return review(root,s);
 if(at==='path')return Campaign.render(root,where);
 home(root,s);
}
function refresh(){
 Campaign.refresh();
 const root=document.querySelector('.cr-root[data-reminders]');
 if(!root||document.hidden)return;
 const s=state(),n=due(s).length;
 if(+root.dataset.reminders===n)return;
 root.dataset.reminders=n;
 const old=root.querySelector('.cr-memory');
 if(old)old.outerHTML=memory(s);
 const recall=root.querySelector('[data-cr-review]');if(recall)recall.onclick=()=>go('review');
 root.querySelectorAll('.cr-shelf [data-tool]').forEach(b=>{
   const i=+b.dataset.tool;
   if(s.jobs[i]?.due<=Date.now())b.querySelector('small').innerHTML=icon('clock',14)+' Время повторить';
 });
}
document.addEventListener('visibilitychange',refresh);
window.addEventListener('focus',refresh);
window.addEventListener('storage',e=>{
 if(![Lab.prefix+'career',Lab.prefix+'campaign'].includes(e.key))return;
 Lab.cache.delete(e.key.slice(Lab.prefix.length));
 if(document.querySelector('.cr-root'))window.renderRoute();
});
Object.assign(Career,{render,refresh,sentence,collection,options,feedback,header,finish,replayDone});
})();
