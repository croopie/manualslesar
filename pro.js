(() => {
'use strict';
const {icon,esc,get,set,day}=Lab;
const modules=window.ProModules={};
const groups={
 diagnosis:['Диагностика','search','Собери факты и докажи причину своими словами.'],
 assembly:['Разборка и сборка','wrench','Разбери узел на схеме и проверь результат ремонта.'],
 docs:['Мануалы и схемы','book','Найди нужную строку в документации и проследи путь масла.'],
 photo:['Дефектовка','camera','Отдели то, что видно, от того, что ещё предстоит проверить.'],
 estimate:['Запчасти и смета','math','Проверь совместимость и посчитай затраты на ремонт.'],
 talk:['Разговор с мастером','lang','Уточни задачу и объясни результат по-английски.'],
 field:['С наставником','journal','Отдельный дневник наблюдений на реальной технике.']
};
const catalog=()=>Object.entries(groups).flatMap(([group])=>(modules[group]?.tasks||[]).map((task,i)=>({
 ...task,group,i,key:group+'/'+task.id,href:'#career/pro-'+group+'-'+i
})));
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
function valid(state){
 if(!obj(state))return false;
 const all=new Set(catalog().map(t=>t.key));
 return Object.entries(state).every(([id,r])=>all.has(id)&&obj(r)&&Object.keys(r).length===7&&
  int(r.at)&&int(r.due)&&int(r.touch)&&Number.isInteger(r.level)&&r.level>=0&&r.level<=4&&
  typeof r.solo==='boolean'&&typeof r.help==='boolean'&&(!r.solo||!!r.at)&&(!r.due||!!r.at)&&
  (r.draft===null||obj(r.draft)&&JSON.stringify(r.draft).length<=8192));
}
function status(s=get('pro',{})){
 const all=catalog(),desk=all.filter(x=>x.group!=='field'),done=t=>!!s[t.key]?.at;
 const counts=Object.fromEntries(Object.keys(groups).map(g=>[g,all.filter(t=>t.group===g&&done(t)).length]));
 const badges=Object.keys(groups).filter(g=>g!=='field'&&counts[g]);
 const unlocked=badges.length===6;
 const open=t=>!t.capstone||unlocked;
 const byTurn=desk.slice().sort((a,b)=>Number(!!a.capstone)-Number(!!b.capstone)||a.i-b.i);
 const last=byTurn.filter(t=>s[t.key]?.draft&&open(t)).sort((a,b)=>s[b.key].touch-s[a.key].touch)[0];
 const due=desk.filter(t=>s[t.key]?.due&&s[t.key].due<=Date.now()).sort((a,b)=>s[a.key].due-s[b.key].due);
 return {s,all,desk,counts,badges,open,due,won:desk.filter(done).length,solo:desk.filter(t=>s[t.key]?.solo).length,
   next:last||byTurn.find(t=>!done(t)&&open(t))||due[0]};
}
function link(){
 const {won,desk,counts}=status();
 return `<a class="pr-entry" href="#career/pro"><span class="pr-symbol">${icon('case',23)}</span>
 <span><strong>Практикум · ${won} из ${desk.length}</strong><small>Заявки без вариантов ответа, разборка и работа с наставником${counts.field?' · '+counts.field+' в дневнике':''}</small></span>${icon('next')}</a>`;
}
function list(info,g){
 const {s,all,open,counts}=info,[title,ic,about]=groups[g];
 const tasks=all.filter(x=>x.group===g);
 return `<details class="pr-group panel" data-pr-group="${g}">
 <summary><span class="pr-symbol">${icon(ic,22)}</span><b>${title}</b><span>${counts[g]} / ${tasks.length}</span></summary>
 <p>${about}</p>
 ${tasks.map(t=>{
   const r=s[t.key],ico=!open(t)?'lock':r?.draft&&!r.at?'clock':!r?.at?'next':r.solo&&g!=='field'?'star':'check';
   const caption=!open(t)?'Нужны 6 отметок':r?.draft&&g!=='field'?'Продолжить':r?.at?
    g==='field'?'Открыть лист':r.due<=Date.now()?'Пора повторить':r.solo?'Без подсказки':'С разбором':t.capstone?'Итоговое дело':'';
   const inside=`<span>${esc(t.title)}</span><small>${caption}</small>${icon(ico,17)}`;
   return open(t)?`<a class="pr-job ${r?.at?'pr-pass':''}" href="${t.href}">${inside}</a>`:`<div class="pr-job muted">${inside}</div>`;
 }).join('')}</details>`;
}
function top(back,title){
 return `<div class="cr-row cr-top"><a class="cr-back" href="${back}">${icon('back',17)} ${back==='#career'?'К карьере':'К практикуму'}</a><span class="cr-label">${esc(title)}</span></div>`;
}
function home(root){
 const info=status(),{s,won,desk,next,due,solo,badges}=info;
 const focus=next||desk.find(t=>!s[t.key]?.solo)||desk[0];
 const go=next&&s[next.key]?.draft?'Продолжить':next&&!s[next.key]?.at?'Начать задание':'Повторить';
 root.innerHTML=top('#career','Практикум · '+won+' из '+desk.length)+`
 <section class="pr-lead">
 <div><div class="cr-badge">${icon(groups[focus.group][1],16)} ${groups[focus.group][0]} · ${next?'Следующий шаг':'Всё пройдено'}</div>
 <h1>${esc(focus.title)}</h1><p>${esc(focus.brief)}</p>
 <a class="btn cr-primary" href="${focus.href}">${go} ${icon('next',18)}</a></div>
 <div class="pr-stamps"><b>${badges.length} из 6 отметок</b>
 <div>${Object.keys(groups).filter(g=>g!=='field').map(g=>`<span class="${badges.includes(g)?'pr-lit':''}" title="${groups[g][0]}">${icon(groups[g][1],25)} <small>${groups[g][0].split(' ')[0]}</small></span>`).join('')}</div>
 <p>${badges.length<6?'Реши по заданию в шести разделах, чтобы открыть итоговое дело.':'Итоговое дело доступно в диагностике.'}</p></div>
 </section>
 <div class="pr-status"><span>${icon('star',16)} Без подсказок · ${solo}</span>
 ${due.length?`<a href="${due[0].href}">${icon('clock',16)} Пора повторить · ${due.length}</a>`:'<span>Отметки остаются при повторе</span>'}</div>
 <div class="pr-grid">${Object.keys(groups).map(g=>list(info,g)).join('')}</div>
 <p class="muted fine pr-foot">В зачёт идут учебные задания. Практика с наставником учитывается отдельно, по твоим записям. Все черновики входят в копию прогресса на этом устройстве.</p>`;
}
let clean=[];
function leave(){
 for(const fn of clean.splice(0))fn();
}
function render(root,where){
 const info=status(),t=info.all.find(task=>task.href==='#career/'+where);
 root.classList.add('pr-root');
 if(!t||!info.open(t))return home(root);
 const {group:g,key,i}=t,field=g==='field';
 const r=info.s[key]||{draft:null,help:false,at:0,touch:0,due:0,solo:false,level:0};
 const title=groups[g][0]+' · '+(i+1)+' / '+modules[g].tasks.length;
 root.innerHTML=top('#career/pro',title)+`<h1 class="pr-title">${esc(t.title)}</h1><div class="pr-task"></div>`;
 const box=root.querySelector('.pr-task');
 function store(){
   const state=get('pro',{});
   r.touch=Date.now();
   state[key]=r;
   set('pro',state);
 }
 function finish(note,keep=false){
   if(!box.isConnected)return;
   leave();
   const now=Date.now(),assisted=r.help,was=!!r.at,earned=!field&&!info.counts[g];
   if(!field){
     if(!assisted)r.solo=true;
     if(assisted||!was||now>=r.due){
       r.level=assisted?0:Math.min(4,r.level+1);
       r.due=now+[600000,day,3*day,7*day,21*day][r.level];
     }
   }
   r.at=now;r.help=false;if(!keep)r.draft=null;
   store();
   const after=status();
   const next=field?after.all.find(x=>x.group==='field'&&!after.s[x.key]?.at):
     earned&&after.badges.length===6?after.all.find(x=>x.capstone):after.next;
   const msg=field?'Лист практики сохранён':earned?'Новая отметка · '+groups[g][0]:was?'Повтор завершён':'Задание выполнено';
   root.innerHTML=top('#career/pro',title)+`<section class="panel cr-win pr-result">
    <div class="pr-seal">${icon(field?'journal':earned?'star':'check',36)}</div>
    <h1>${esc(msg)}</h1><p>${esc(note)}</p>
    ${field?'<p class="muted">Отметка основана на твоей записи. Допуск к работе определяет работодатель.</p>':
    `<p class="muted">${assisted?'С подсказкой':'Без подсказки'} · Повтор ${new Date(r.due).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`}
    <div class="flow-btns">${next?`<a class="btn primary" href="${next.href}">Дальше · ${esc(next.title)} ${icon('next',16)}</a>`:''}
    <a href="#career/pro" class="btn">Все задания</a></div></section>`;
   window.scrollTo(0,0);
 }
 const api={repeat:!!r.at,draft:structuredClone(r.draft),save(value){
    if(!box.isConnected)return;
    if(value!==null&&(!obj(value)||JSON.stringify(value).length>8192))throw Error('Неверный формат черновика');
    r.draft=structuredClone(value);store();
   },hint(){if(!r.help&&box.isConnected){r.help=true;store()}},finish,onExit(fn){clean.push(fn)}};
 modules[g].render(box,i,api);
}
window.Pro={link,render,leave,status,valid};
})();
