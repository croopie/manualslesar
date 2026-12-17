(() => {
'use strict';
const {esc,icon}=Lab;
const tasks=ProCases;
const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const value=s=>/^\s*\d+(?:[,.]\d+)?\s*$/.test(s)?Number(s.replace(',','.')):NaN;
function action(s){
 const t=normalize(s);
 if(/повтор|сопостав|перемер|перепровер|недостаточ|нет данн|еще замер|повторн/.test(t))return 'repeat';
 if(/не закры|не выпуск|открыт|остав|продолж|нельзя|запрет|останов|дальше|доработ|искать|рано|не готов/.test(t))return 'hold';
 if(/^(закрыть|закрываю|готово|закрываем|можно закрыть|заявку закрыть|можно закрывать|закрыта|зачесть)( заявку| дело)?$/.test(t))return 'close';
 return '';
}
function match(r,text){
 const phrase=normalize(text);
 if(!phrase||phrase.length>80||/(^| )(не|нет|или|исправен|без|исправна|отсутствует)( |$)/.test(phrase))return false;
 return r.match.test(phrase);
}
function find(logs,input){
 const text=normalize(input);
 // Prefer the explicit name when the learner copies a heading from the index.
 const label=logs.findIndex(l=>normalize(l.label)===text);
 if(label!==-1)return label;
 return logs.findIndex(l=>l.find.test(text));
}
const blank=n=>({n,seen:[],evidence:[],initial:'',cause:'',calc:'',decision:'',query:'',mode:'search',help:0});
function valid(d,task){
 const list=a=>Array.isArray(a)&&a.length<=5&&a.every(x=>Number.isInteger(x)&&x>=0&&x<5)&&new Set(a).size===a.length;
 if(!d||!Number.isInteger(d.n)||!task.rounds[d.n]||!list(d.seen)||!list(d.evidence)||!d.evidence.every(x=>d.seen.includes(x))||
    !['search','control','conclusion'].includes(d.mode)||![0,1,2].includes(d.help)||
    !['calc','cause','decision','query','initial'].every(k=>typeof d[k]==='string'&&d[k].length<=140))return false;
 const r=task.rounds[d.n];
 return d.mode==='search'||(proof(d,r)===''&&(d.mode==='control'||action(d.decision)===r.verdict));
}
function proof(d,r){
 if(d.evidence.length!==2)return 'Отметь в журнале два протокола, на которых основан вывод.';
 if(![0,1].every(k=>d.evidence.includes(k)))return 'Одна из записей не доказывает причину. Проверь, есть ли у тебя и локализация дефекта, и сравнение с нормой.';
 if(!match(r,d.cause))return 'Не получилось подтвердить название. Проверь, какая именно деталь или узел объясняет обе записи. Напиши одно короткое название без перечисления. Если формулировка мешает, открой разбор.';
 if(value(d.calc)!==r.value)return 'Сверь единицы и разницу двух показаний. Введи только число. Дробную часть можно отделить запятой или точкой.';
 return '';
}
function render(box,i,api){
 const t=api.repeat?{...tasks[i],rounds:tasks[i].rounds.map(r=>r.repeat)}:tasks[i];
 let d=valid(api.draft,t)?api.draft:blank(0);
 const persist=()=>api.save(d);
 const $=q=>box.querySelector(q);
 function draw(){
  const r=t.rounds[d.n],search=d.mode==='search',done=d.mode==='conclusion';
  const recorded=d.seen.map(k=>`<label class="px-record">
    <input type="checkbox" data-px-log="${k}" ${d.evidence.includes(k)?'checked':''} ${search?'':'disabled'}>
    <span><b>${esc(r.logs[k].label)}</b>${esc(r.logs[k].text)}</span></label>`).join('');
  const chosen=d.evidence.length===2;
  const initial=d.initial?`<p class="px-first">Первая версия · ${esc(d.initial)}</p>`:'';
  const names=r.logs.map(l=>l.label).sort((a,b)=>a.localeCompare(b,'ru'));
  const guide=d.help?`<aside class="px-help"><b>${d.help===1?'Подсказка':'Разбор мастера'}</b>
    <p>${esc(r.tip)}</p>${d.help===2?`<p>${esc(r.logs[0].label)} + ${esc(r.logs[1].label)}. ${esc(r.answer)}. ${esc(r.calc)}</p><p>${esc(r.why)}</p>`:''}</aside>`:'';
  box.innerHTML=`<section class="px-brief"><b>${d.n?'Следующий дефект · '+(d.n+1):api.repeat?'Повтор · новые замеры':'Сообщение мастера'}</b><p>${esc(r.symptom)}</p>
   <small>Учебный случай. Запрашивай готовые протоколы. Числа и допуски относятся только к этой задаче.</small></section>
   <div class="px-layout"><section class="panel px-book">
   <h2>${icon('journal',21)} Журнал проверок</h2>
   ${search?`<form class="px-ask"><label for="px-query">Что хочешь проверить?</label>
   <div><input type="text" id="px-query" maxlength="120" autocomplete="off" placeholder="Название узла или параметра" value="${esc(d.query)}"><button class="btn primary">Запросить</button></div>
   <p role="status" class="px-alert" data-px-alert></p></form>
   <details class="px-index"><summary>Как запросить протокол</summary>
   <p>Напиши название одной проверки. Поиск работает по ключевым словам. Если запрос не распознан, впиши точное название из описи.</p>
   <p>Опись мастерской · ${esc(names.join(' · '))}</p></details>`:''}
   <p class="px-count">${d.seen.length?'Опорные записи · '+d.evidence.length+' из 2':'Запроси записи и отметь две, которые вместе доказывают вывод.'}</p>
   <div class="px-notes">${recorded}</div></section>
   <section class="panel px-answer">
   ${search?`<div class="px-predict" ${chosen?'hidden':''}>
      <h2>С какой версии начнёшь?</h2>
      <label for="px-initial">Предположи причину до расчёта. Можешь оставить поле пустым.</label>
      <input type="text" id="px-initial" placeholder="Моя первая версия" maxlength="140" value="${esc(d.initial)}">
      <p>Запроси протоколы. Отметь две записи в журнале. Тогда появится вопрос по замерам.</p>
      <small class="muted">Версию сохраним для сравнения. Она не влияет на зачёт.</small>
    </div>
    <form class="px-proof" ${chosen?'':'hidden'}><h2>Твой диагноз</h2><label for="px-cause">${esc(r.prompt)}</label>
    <input type="text" id="px-cause" autocomplete="off" maxlength="80" value="${esc(d.cause)}">
    <label for="px-calc">${esc(r.q)}</label>
    <div class="px-unit"><input type="text" id="px-calc" inputmode="decimal" maxlength="15" value="${esc(d.calc)}"><b>${esc(r.unit)}</b></div>
    <p class="px-alert" role="alert"></p>
    <button class="btn primary">Обосновать диагноз ${icon('next',17)}</button></form>
    ${guide}${d.help<2?`<button class="cr-info" data-px-help>${icon('guide',16)} ${d.help?'Показать разбор':'Нужна подсказка'}</button>`:''}`:
   `${initial}<p class="px-found">${icon('check',18)} ${esc(r.answer)}</p><p>${esc(r.why)}</p><p class="px-sum">${esc(r.calc)}</p>
   <h2>Контроль после ремонта</h2><p>${esc(r.after)}</p>
   ${done?`<p class="px-found">${esc(r.result)}</p><button class="btn primary" data-px-forward>${d.n+1===t.rounds.length?'Сдать отчёт':'Продолжить поиск'} ${icon('next',17)}</button>`:
   `<form class="px-control"><label for="px-decision">Как поступишь с заявкой?</label>
   <p class="muted fine">Введи действие. «Закрыть» при подтверждённом результате, «повторить замер» при несравнимых условиях или «оставить открытой», если дефект остался.</p>
   <input type="text" id="px-decision" maxlength="80" value="${esc(d.decision)}" autocomplete="off">
   <p class="px-alert" role="alert"></p><button class="btn primary">Проверить решение</button></form>`}`}
   </section></div>`;
  for(const k of ['cause','calc','query','decision','initial']){
    const el=$('#px-'+k);
    if(el)el.oninput=()=>{d[k]=el.value;persist()};
  }
  if(search){
    $('.px-ask').onsubmit=e=>{
      e.preventDefault();
      const k=find(r.logs,d.query);
      if(k<0||d.seen.includes(k)){
        $('[data-px-alert]').textContent=k<0?'Такая проверка не найдена. Укажи один параметр или загляни в опись.':'Запись уже есть в журнале. Запроси другую проверку.';
        $('#px-query').select();return;
      }
      d.seen.unshift(k);d.query='';persist();draw();
      $('[data-px-alert]').textContent='Получено · '+r.logs[k].label;
      $('#px-query').focus({preventScroll:true});
    };
    for(const el of box.querySelectorAll('[data-px-log]'))el.onchange=()=>{
      const k=+el.dataset.pxLog;
      if(el.checked&&d.evidence.length>=2){
        el.checked=false;$('.px-count').textContent='Сначала сними одну из двух отметок.';return;
      }
      d.evidence=el.checked?[...d.evidence,k]:d.evidence.filter(j=>j!==k);
      $('.px-count').textContent='Опорные записи · '+d.evidence.length+' из 2';
      $('.px-predict').hidden=d.evidence.length===2;
      $('.px-proof').hidden=d.evidence.length!==2;
      $('.px-proof .px-alert').textContent='';
      persist();
    };
    $('.px-proof').onsubmit=e=>{
      e.preventDefault();const msg=proof(d,r);
      if(msg){$('.px-proof .px-alert').textContent=msg;return}
      d.mode='control';persist();draw();$('.px-answer').scrollIntoView({block:'nearest'});$('#px-decision').focus({preventScroll:true});
    };
    const help=$('[data-px-help]');
    if(help)help.onclick=()=>{d.help++;api.hint();persist();draw();$('.px-help').scrollIntoView({block:'nearest'})};
  }else if(!done){
    $('.px-control').onsubmit=e=>{
      e.preventDefault();const v=action(d.decision);
      if(v!==r.verdict){
        $('.px-control .px-alert').textContent=!v?'Не распознал действие. Введи один из глаголов из инструкции.':
          r.verdict==='hold'?'Одна жалоба осталась. Прочти последнюю строку протокола.':
          r.verdict==='repeat'?'Сравни, при какой нагрузке записали показания до и после.':
          'Сопоставь условия, числа и наличие жалобы. Есть ли основание продолжать поиск?';
        return;
      }
      d.mode='conclusion';persist();draw();$('[data-px-forward]').scrollIntoView({block:'nearest'});
    };
  }else $('[data-px-forward]').onclick=()=>{
    if(d.n+1===t.rounds.length){
      api.finish(t.rounds.map(x=>x.answer+'.').join(' ')+' '+r.result);return;
    }
    d=blank(d.n+1);persist();draw();window.scrollTo(0,0);
  };
 }
 draw();
}
window.ProModules.diagnosis={tasks,render};
})();
