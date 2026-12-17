(() => {
'use strict';
const {esc,icon,get,set,day,download}=Lab;
const tasks=window.proShifts;
const to=i=>'#career/pro-shift-'+i;
const date=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const delays=[0,7,30];
const shown=row=>row.some(s=>s.trim())?row.join(' · '):'Открыт разбор';
const blank=step=>step.fields.map(()=>'');

function passes(f,raw){
 const text=raw.trim();
 if(f.kind==='code')return text.replace(/\s+/g,'').toUpperCase()===f.answer;
 if(f.kind==='number'){
   const n=text.replace(',','.');
   return /^\d+(?:\.\d+)?$/.test(n)&&Number(n)===Number(f.answer.replace(',','.'));
 }
 const phrase=text.toLowerCase().replace(/[.!?]+$/,'').replace(/,/g,' ').replace(/\s+/g,' ').trim();
 if(f.kind==='english')return f.pattern.test(phrase);
 return [f.answer,...f.also].some(v=>phrase===v.toLowerCase());
}
const accepted=(step,entry)=>step.fields.every((f,n)=>passes(f,entry[n]));
const score=(task,r)=>r.archive.filter((row,i)=>accepted(task.steps[i],row)).length;
const completed=r=>!!r?.done;
const allowed=s=>s.badges.length===6&&s.desk.some(t=>t.capstone&&s.s[t.key]?.at);
function valid(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(id=>!tasks.some(t=>t.id===id)))return false;
 const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000-30*day;
 const row=(arr,step)=>Array.isArray(arr)&&arr.length===step.fields.length&&arr.every(x=>typeof x==='string'&&x.length<=160);
 return tasks.every((task,i)=>{
   if(!Object.hasOwn(data,task.id))return true;
   const r=data[task.id],steps=task.steps;
   if(i&&!completed(data[tasks[i-1].id]))return false;
   if(!r||typeof r!=='object'||Object.keys(r).length!==5||!stamp(r.started)||!(r.done===0||stamp(r.done)&&r.done>=r.started)||
      !Array.isArray(r.archive)||r.archive.length>steps.length||typeof r.review!=='boolean'||
      !r.archive.every((entry,k)=>row(entry,steps[k])))return false;
   const k=r.archive.length-Number(r.review);
   if(r.done)return k===steps.length&&r.draft===null&&!r.review;
   return k>=0&&k<steps.length&&row(r.draft,steps[k]);
 });
}
function read(){
 const s=get('certPractice',{});
 return valid(s)?s:{};
}
function target(data,i){
 if(!i)return 0;
 const start=data[tasks[0].id]?.done;
 return start?start+delays[i]*day:0;
}
const early=(data,i)=>data[tasks[i].id]?.started<target(data,i);
function label(data,i){
 const t=tasks[i],r=data[t.id],due=target(data,i);
 if(completed(r))return score(t,r)+' / '+t.steps.length+' с первого раза'+(early(data,i)?' · досрочно':'');
 if(r)return 'Продолжить · '+Math.min(t.steps.length,r.archive.length+(r.review?0:1))+' / '+t.steps.length;
 if(i&&!completed(data[tasks[i-1].id]))return 'После предыдущей смены';
 if(due>Date.now())return 'Лучше пройти '+date(due);
 return 'Готова к прохождению';
}
function focus(info){
 if(!allowed(info))return null;
 const data=read(),i=tasks.findIndex(t=>!completed(data[t.id]));
 if(i<0||(!data[tasks[i].id]&&(target(data,i)>Date.now()||info.s[info.next?.key]?.draft)))return null;
 return {href:to(i),title:tasks[i].title,brief:tasks[i].job,group:'diagnosis',active:!!data[tasks[i].id]};
}
function entry(info){
 const unlocked=allowed(info);
 if(!unlocked)return info.badges.length===6?
   `<a class="ps-invite" href="${info.desk.find(t=>t.capstone).href}">${icon('flag',22)} <span><b>Итоговое дело · КПП</b><small>После него откроются три контрольные смены.</small></span>${icon('next',18)}</a>`:'';
 const data=read();
 const passed=tasks.filter(t=>completed(data[t.id])).length;
 const head=passed===3?'Три смены завершены':'Контрольные смены · '+passed+' из 3';
 return `<section class="ps-streak panel"><h2>${icon('flag',20)} ${head}</h2>
 <p>Проверь себя на других машинах. Сохраним первый ответ до разбора. Для второй и третьей смен рекомендуем паузу до 7-го и 30-го дня после первой.</p>
 <div>${tasks.map((t,i)=>{
   const tag=i>passed?'div':'a';
   return `<${tag} ${i>passed?'':`href="${to(i)}"`} class="ps-card ${i===passed?'ps-now':''}">
    <small>${i?'День '+delays[i]:'Первая проверка'} ${icon(i<passed?'check':i===passed?'next':'lock',16)}</small>
    <b>${esc(t.title)}</b><span>${esc(label(data,i))}</span></${tag}>`;
 }).join('')}</div></section>`;
}
function render(root,where,info,top){
 const match=/^pro-shift-([0-2])$/.exec(where);
 if(!match||!allowed(info))return false;
 const i=Number(match[1]),task=tasks[i],data=read();
 if(i&&!completed(data[tasks[i-1].id]))return false;
 let r=data[task.id];
 const persist=()=>{
   if(!root.isConnected)return;
   data[task.id]=r;
   if(!valid(data))throw Error('Некорректная запись контрольной смены');
   set('certPractice',data);
 };
 const title=top('#career/pro','Контрольная смена · '+(i+1)+' из 3');
 const due=target(data,i);
 const $=q=>root.querySelector(q);
 if(!r){
   const ahead=due>Date.now();
   root.innerHTML=title+`<section class="ps-start panel">
    <div class="cr-label">${esc(task.asset)}</div><h1>${esc(task.title)}</h1>
    <p>${esc(task.job)}</p>
    <ol><li>Семь решений по одной машине. Пользуйся данными на экране и считай на бумаге.</li>
    <li>Первый ответ сохраняется. Если не знаешь, открой разбор, затем внеси исправление.</li>
    <li>В конце увидишь, что получилось сразу и что стоит разобрать с мастером.</li></ol>
    ${ahead?`<p class="ps-warn">Рекомендуем начать ${date(due)}. Если начнёшь сейчас, в отчёте останется отметка «досрочно». Повторить эту проверку с чистого листа нельзя.</p>`:''}
    <p class="muted fine">Это учебная машина. Не применяй эти числа на технике. Не указывай данные клиента или предприятия.</p>
    <div class="flow-btns">${ahead?'<a class="btn primary" href="#career/pro">Вернуться к тренировкам</a>':''}
    <button class="btn ${ahead?'':'primary'}" data-ps-start>${ahead?'Пройти досрочно':'Принять смену'} ${icon('next',17)}</button></div></section>`;
   $('[data-ps-start]').onclick=()=>{
     r={started:Date.now(),done:0,archive:[],review:false,draft:blank(task.steps[0])};
     persist();draw();
   };
 }else draw();
 function draw(){
   if(r.done)return report();
   const k=r.archive.length-Number(r.review),step=task.steps[k];
   const first=r.archive[k],right=first&&accepted(step,first);
   const rowClass=j=>j===k?'active':j>k?'':accepted(task.steps[j],r.archive[j])?'pass':'fixed';
   const key=step.fields.map(f=>f.answer).join(' · ');
   root.innerHTML=title+`<div class="ps-ribbon"><b>${esc(task.title)}</b><span>${esc(task.asset)} · ${k+1} / ${task.steps.length}</span></div>
    <div class="ps-ticks" aria-hidden="true">${task.steps.map((_,j)=>`<i class="${rowClass(j)}"></i>`).join('')}</div>
    <section class="ps-case"><div class="ps-data panel"><div class="cr-label">Учебный наряд</div>
      <h1>${esc(step.title)}</h1><p>${esc(step.text)}</p>
      ${step.rows?`<dl>${step.rows.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}
      <details><summary>Исходная жалоба</summary><p>${esc(task.job)}</p></details>
    </div>
    <form class="panel ps-form" autocomplete="off">
     ${r.review?`<div class="ps-reason ${right?'ps-ok':''}" role="status"><b>${right?'Верно с первой попытки':'Разбор с мастером'}</b>
      <p>Первый ответ · ${esc(shown(first))}</p><p>${esc(step.why)}</p>
      ${right?'':`<strong>Образец · ${esc(key)}</strong>`}</div>`:''}
     ${right?'':`<h2>${r.review?'Исправь ответ':'Твоё решение'}</h2>
       ${step.fields.map((f,j)=>`<label>${esc(f.label)}<input type="text" data-ps-input="${j}" maxlength="160" ${f.kind==='number'?'inputmode="decimal"':f.kind==='english'?'lang="en" spellcheck="false"':''} value="${esc(r.draft[j])}"></label>`).join('')}
       <p class="fine muted">${step.fields.some(f=>f.kind==='number')?'Числа вводи без единиц. Можно с точкой или запятой.':step.fields[0].kind==='english'?'Напиши фразу целиком. Проверяются предусмотренные варианты.':'Введи только то, что спрашивается.'}</p>`}
     <p class="ps-msg" role="alert"></p>
     <button class="btn primary" type="submit">${r.review?k===task.steps.length-1?'Подвести итог':'Продолжить':'Сдать первый ответ'} ${icon('next',16)}</button>
     ${r.review?'':'<button type="button" class="cr-info" data-ps-skip>Не знаю · перейти к разбору</button>'}
    </form></section>`;
   window.scrollTo(0,0);
   for(const el of root.querySelectorAll('[data-ps-input]'))el.oninput=()=>{
     r.draft[Number(el.dataset.psInput)]=el.value;
     $('.ps-msg').textContent='';persist();
   };
   const submit=skip=>{
     if(!r.review){
       if(!skip&&r.draft.some(v=>!v.trim())){$('.ps-msg').textContent='Заполни каждое поле или открой разбор.';return}
       r.archive.push(skip?blank(step):r.draft.slice());
       r.review=true;
     }else{
       if(!right&&!accepted(step,r.draft)){
         $('.ps-msg').textContent='Сверь исправление с образцом над полями. Первый ответ уже сохранён.';
         return;
       }
       r.review=false;
       if(k+1===task.steps.length){r.done=Math.max(r.started,Date.now());r.draft=null}
       else r.draft=blank(task.steps[k+1]);
     }
     persist();draw();
     if(r.review)$('.ps-form').scrollIntoView({block:'nearest'});
   };
   $('.ps-form').onsubmit=e=>{e.preventDefault();submit(false)};
   const skip=$('[data-ps-skip]');if(skip)skip.onclick=()=>submit(true);
 }
 function report(){
   const right=score(task,r),missed=task.steps.filter((s,n)=>!accepted(s,r.archive[n]));
   const safety=task.steps.some((s,n)=>s.safety&&!passes(s.fields.at(-1),r.archive[n].at(-1)));
   const summary=right+' из '+task.steps.length+' с первой попытки';
   const interval=i?early(data,i)?'Досрочно. Результат не подтверждает сохранение навыка за весь интервал.':
    'После первой смены прошло полных дней · '+Math.floor((r.started-data[tasks[0].id].done)/day):'Первая проверка · '+date(r.done);
   const rows=task.steps.map((s,n)=>[s.title,'Первый ответ · '+shown(r.archive[n]),
    'Образец · '+s.fields.map(f=>f.answer).join(' · '),s.why]);
   root.innerHTML=title+`<section class="ps-start panel"><div class="cr-label">${esc(task.title)}</div>
    <h1>${summary}</h1><p>${esc(interval)}</p>
    ${safety?'<p class="ps-warn">Решение о приёмке потребовало разбора. Повтори контроль с наставником до работы на технике.</p>':''}
    ${i<2&&!data[tasks[i+1].id]?`<p>Следующая проверка · ${date(target(data,i+1))}</p>`:''}
    ${task.steps.map((s,n)=>`<details class="ps-result" ${!accepted(s,r.archive[n])?'open':''}><summary>${esc(s.title)} · ${accepted(s,r.archive[n])?'сразу':'после разбора'}</summary>
      ${rows[n].slice(1).map(text=>`<p>${esc(text)}</p>`).join('')}
      <a href="#career/pro-${s.ref}">Потренироваться в практикуме →</a></details>`).join('')}
    <div class="flow-btns"><a class="btn primary" href="#career/pro-field-${safety?9:task.mentor}">Карта для наставника</a>
    <button class="btn" data-ps-export>${icon('download',16)} Скачать отчёт</button><a class="btn" href="#career/pro">К практикуму</a></div>
    <p class="muted fine">${missed.length?'Все исправления учтены отдельно от первых ответов. ':''}Это учебная проверка, допуск к работе выдаёт работодатель.</p></section>`;
   $('[data-ps-export]').onclick=()=>download('check-'+task.id+'.txt','\uFEFF'+
     [task.title,summary,interval,'Завершено · '+date(r.done),...rows.map(a=>a.join('\n'))].join('\n\n'));
   window.scrollTo(0,0);
 }
 return true;
}
window.ShiftCheck={render,entry,valid,allowed,focus};
})();
