(() => {
'use strict';
const {esc,day}=Lab;
const delays=[1,3,7,14,30];
function due(c){
 if(c.review)return c.review.due;
 const t=new Date(c.date+'T00:00:00');t.setDate(t.getDate()+1);return t.getTime();
}
const ready=c=>c.checks&&c.cause&&c.result;
function plan(box,rows){
 const closed=rows.filter(c=>c.status==='done');
 if(!closed.length)return;
 const complete=closed.filter(ready).sort((a,b)=>due(a)-due(b));
 const pending=complete.filter(c=>due(c)<=Date.now());
 const gap=closed.find(c=>!ready(c));
 const recent=closed.filter(c=>Date.parse(c.date+'T23:59:59')>=Date.now()-30*day&&c.date<=Journal.today());
 const n=level=>recent.filter(c=>c.work?.level===level).length;
 const bySystem=new Map();
 for(const c of recent){
  if(!c.group||c.group==='Другое')continue;
  const key=c.group;
  const stats=bySystem.get(key)||{total:0,help:0};
  stats.total++;
  if(c.work?.level==='hint'||c.work?.level==='lead')stats.help++;
  bySystem.set(key,stats);
 }
 const lead=[...bySystem].sort((a,b)=>b[1].help-a[1].help||b[1].total-a[1].total)[0];
 const practice=lead&&recent.find(c=>c.group===lead[0]&&['hint','lead'].includes(c.work?.level));
 const guide=practice&&findTerms.symptoms(fieldGuide.filter(g=>g.group===practice.group),practice.symptom)[0];
 const review=pending[0],item=review||gap;
 const action=review?'Объяснить решение по памяти · '+pending.length:'Дополнить разбор';
 box.innerHTML=`<div class="sh-coaching">
 <span class="eyebrow">Из ваших ремонтов</span>
 ${item?`<p>${esc(item.machine.slice(0,68))} · ${esc(item.symptom.slice(0,110))}</p>
  <a class="text-link" href="#journal/${review?'recall':'why'}-${item.id}">${action} →</a>`:''}
 ${!review&&complete.length?'<p class="fine">Ближайшее повторение — '+new Date(due(complete[0])).toLocaleDateString('ru-RU')+'</p>':''}
 ${recent.length?`<details><summary>За 30 дней решено · ${recent.length}</summary>
 <p>Самостоятельно — ${n('solo')}, с подсказкой — ${n('hint')}, с наставником — ${n('lead')}, без отметки — ${recent.length-n('solo')-n('lead')-n('hint')}.</p>
 ${[...bySystem].map(([group,s])=>'<p>'+esc(group)+' · '+s.total+', с помощью — '+s.help+'</p>').join('')}
 </details>`:''}
 ${guide?`<p>В разделе «${esc(lead[0])}» вам помогали чаще всего. Повторите похожий случай.</p><a class="text-link" href="#guide/${guide.id}">${esc(guide.title)} →</a>`:''}
 </div>`;
}
function grade(box,c){
 const slot=document.createElement('div');
 slot.className='sh-rating';
 const step=c.review?.step||0;
 const early=due(c)>Date.now();
 const next=Math.min(5,step+1);
 slot.innerHTML=`<p>Удалось назвать проверку, причину и результат?</p>
 <div class="flow-btns"><button class="btn" data-recall="0">Повторить завтра</button>
 <button class="btn primary" data-recall="1">${early?'Вспомнил досрочно':'Вспомнил · через '+delays[next<5?next:4]+' дн.'}</button></div><p class="fine" role="status"></p>`;
 box.append(slot);
 const note=slot.querySelector('[role=status]');
 for(const btn of slot.querySelectorAll('button'))btn.onclick=async()=>{
   const success=btn.dataset.recall==='1';
   const n=success?next:0;
   const date=new Date();date.setDate(date.getDate()+delays[Math.min(n,4)]);date.setHours(0,0,0,0);
   const review=early&&success?(c.review||{step:0,due:due(c)}):{step:n,due:date.getTime()};
   const updated=Math.max(c.updated+1,Date.now());
   for(const b of slot.querySelectorAll('button'))b.disabled=true;
   try{
     if(review!==c.review){
       await JournalDB.save({...c,updated,review},c.updated);
       c.updated=updated;c.review=review;
     }
     note.textContent='Следующий разбор в «Моей смене» — '+new Date(review.due).toLocaleDateString('ru-RU');
   }catch(e){
     note.textContent=e.message;
     for(const b of slot.querySelectorAll('button'))b.disabled=false;
   }
 };
}
window.ShiftCoach={plan,grade};
})();
