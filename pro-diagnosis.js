(() => {
'use strict';
const {esc,icon}=Lab;
const tasks=ProCases;
const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const value=s=>/^\s*\d+(?:[,.]\d+)?\s*$/.test(s)?Number(s.replace(',','.')):NaN;
// Safety and recheck wording matter. A substring like "не повторять" must not
// count as ordering a recheck, nor "не оставить" as keeping a ticket open.
function action(s){
 const t=normalize(s);
 if(/^(?:(?:нужно |следует |необходимо |надо )?(?:повторить|повторю|повторим|перепроверить|перемерить|провести повторный|сделать повторный|запросить повторный)(?: замеры?| тест| проверку| контроль| измерение| испытание)?(?: под нагрузкой| в (?:тех же|исходных) условиях)?|повторн(?:ый замер|ый тест|ая проверка|ое измерение)|недостаточно данных|нет данных|данных недостаточно|нужен повторный замер)$/.test(t))return 'repeat';
 if(/^(?:остав(?:ить|им|ляю|ляем|лю)(?: заявку| дело)? открыто[йм]|оставить(?: заявку)?|продолжить(?: поиск| проверку| диагностику| ремонт)?|искать дальше|открыт[ао]|открытой|остановить(?: машину)?|не выпускать(?: машину)?|(?:заявку )?(?:не |нельзя |рано )закры(?:ть|вать|ваем|ваю)(?: заявку)?|закры(?:ть|вать)(?: заявку)? (?:нельзя|рано)|на доработку|не готова?)$/.test(t))return 'hold';
 if(/^(?:(?:можно )?(?:закрыть|закрывать|закрываю|закрою|закрываем|закроем|завершить|завершаю|зачесть)(?: заявку| дело)?|заявку (?:можно )?закры(?:ть|вать)|заявка закрыта|закрыта|готово)$/.test(t))return 'close';
 return '';
}
const patterns=new Map();
function match(r,text){
 const phrase=normalize(text);
 if(!phrase||text.length>80)return false;
 // Each author-provided name, including negative findings such as a spool
 // that did not return to neutral, is an accepted answer.
 if(phrase===normalize(r.answer))return true;
 const part=phrase.replace(/^(?:(?:это|причина|виноват[ао]?|дело|неисправен|неисправн[ао]|неисправность|поврежден[ао]?|повреждение|проблема|дефект|из за)(?: в)?|в) /,'')
   .replace(/ (?:неисправен|неисправн[ао]|поврежден[ао]?)$/,'');
 if(!patterns.has(r.match))patterns.set(r.match,new RegExp('^(?:'+r.match.source+')$','u'));
 return patterns.get(r.match).test(part);
}
function find(logs,input){
 const text=normalize(input);
 if(text.length<2)return [];
 const labels=logs.map(l=>normalize(l.label));
 const exactLabel=labels.indexOf(text);
 if(exactLabel!==-1)return [exactLabel];
 const names=[],hits=[];
 // Avoid order-dependent routing. A broad query such as "давление"
 // can match more than one channel; let the learner disambiguate it.
 for(const [i,l] of logs.entries()){
   if((' '+text+' ').includes(' '+labels[i]+' '))names.push(i);
   if(l.find.test(text+' ')||labels[i].split(' ').some(w=>w.length>=3&&(' '+text+' ').includes(' '+w+' ')))hits.push(i);
 }
 return names.length?names:hits;
}
function pairValid(r,evidence){
 return evidence.length===2&&r.paths.some(path=>path.every(i=>evidence.includes(i)));
}
function choices(r,keys){
 return keys.slice().sort((a,b)=>r.logs[a].label.localeCompare(r.logs[b].label,'ru')).map(k=>
   `<button type="button" class="px-pick" data-px-request="${k}">${esc(r.logs[k].label)}</button>`).join('');
}
function blank(n,branch){
 return {n,branch,seen:[],evidence:[],initial:'',cause:'',calc:'',decision:'',query:'',mode:'search',help:0};
}
function valid(d,task){
 if(!d||!Number.isInteger(d.n)||!task.rounds[d.n]||!['search','control','conclusion'].includes(d.mode)||![0,1,2].includes(d.help)||
    !['calc','cause','decision','query','initial'].every(k=>typeof d[k]==='string'&&d[k].length<=140))return false;
 const r=task.rounds[d.n];
 const list=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(x=>Number.isInteger(x)&&x>=0&&x<r.logs.length)&&new Set(a).size===a.length;
 return list(d.seen,r.logs.length)&&list(d.evidence,2)&&d.evidence.every(x=>d.seen.includes(x));
}
function proof(d,r){
 if(d.evidence.length!==2)return 'Отметь в журнале два протокола, на которых основан вывод.';
 if(!pairValid(r,d.evidence)){
   if(!r.paths.some(route=>route.some(i=>d.evidence.includes(i))))return 'Обе записи описывают другие узлы или условия. Нужен измеренный признак и отдельная проверка причины.';
   return 'Эти две записи не доказывают причину вместе. Две копии одного замера подтверждают число, но не место потери. Замени одну запись.';
 }
 if(!match(r,d.cause)){
   const text=normalize(d.cause);
   if(/(?:^| )(?:не|нет|без|исправен|исправна|исправно|исправны|отсутствует|цел|целый|работает)(?: |$)/.test(text))return 'В ответе есть отрицание или указание исправности. Назови только неисправный узел или повреждённую деталь.';
   if(/(?:^| )(?:или|и|либо)(?: |$)/.test(text))return 'Выбери одну подтверждённую причину. Если есть ещё одна, проверь её после первого ремонта.';
   return 'Проверка ищет короткое название детали или узла и его синонимы. Сверь название с протоколами и попробуй без пояснений. Если не получилось, открой разбор.';
 }
 if(!Number.isFinite(value(d.calc)))return 'Введи только число. Единица указана справа. Дробную часть можно отделить запятой или точкой.';
 if(value(d.calc)!==r.value)return 'Сверь измерения и единицы. Проверь, нужна разность двух показаний или отклонение от границы допуска.';
 return '';
}
function report(t,d){
 const lines=[t.title,'Учебный разбор. Все нормы условные. Решение о выпуске техники принимает ответственное лицо.'];
 for(const [n,r] of t.rounds.entries()){
   const row=n===d.n?d:d.previous;
   lines.push('','Этап '+(n+1)+' · '+r.symptom);
   if(row&&Array.isArray(row.evidence)&&pairValid(r,row.evidence)&&
      ['cause','initial','decision'].every(k=>typeof row[k]==='string')){
     if(row.initial.trim())lines.push('Моя первая версия · '+row.initial);
     for(const k of row.evidence){
       const l=r.logs[k];
       lines.push('• '+l.label+' · '+l.text);
     }
     lines.push('Мой ответ · '+row.cause,'Моё решение после контроля · '+row.decision);
     if(row.help)lines.push('На этом этапе была открыта подсказка.');
   }else lines.push('Из старой версии доступен только разбор мастера.');
   lines.push('Проверка · '+r.calc,'Вывод · '+r.answer+'. '+r.why,'После ремонта · '+r.after,'Результат · '+r.result);
 }
 lines.push('','Для обсуждения с наставником','Какая запись могла бы опровергнуть мою первую версию?',
   'Какая проверка отделила неисправный узел от соседнего?',
   'Какие данные ещё понадобятся, чтобы перенести вывод на другую модель?');
 return lines.join('\n');
}
function render(box,i,api){
 const branch=tasks[i].blind&&Number.isSafeInteger(api.attempts)?api.attempts%2:api.repeat?1:0;
 const t=branch?{...tasks[i],rounds:tasks[i].rounds.map(r=>r.repeat)}:tasks[i];
 let d=valid(api.draft,t)&&[branch,undefined].includes(api.draft.branch)?api.draft:blank(0,branch);
 // 3.7 saves have no branch and may use a previously over-broad answer.
 // Keep their records and text, asking only for the unsupported step again.
 const saved=t.rounds[d.n];
 if(d.mode!=='search'&&proof(d,saved))d.mode='search';
 if(d.mode==='conclusion'&&action(d.decision)!==saved.verdict)d.mode='control';
 const persist=()=>api.save(d);
 const $=q=>box.querySelector(q);
 function draw(){
  const r=t.rounds[d.n],search=d.mode==='search',done=d.mode==='conclusion';
  const recorded=d.seen.map(k=>`<label class="px-record">
    <input type="checkbox" data-px-log="${k}" ${d.evidence.includes(k)?'checked':''} ${search?'':'disabled'}>
    <span><b>${esc(r.logs[k].label)}</b>${esc(r.logs[k].text)}</span></label>`).join('');
  const chosen=d.evidence.length===2;
  const initial=d.initial?`<p class="px-first">Первая версия · ${esc(d.initial)}</p>`:'';
  const route=r.paths[0].map(k=>r.logs[k].label).join(' + ');
  const prior=d.n?`<p class="px-history">Уже подтверждено · ${esc(t.rounds[d.n-1].answer)}. ${esc(t.rounds[d.n-1].result)}</p>`:'';
  const choicesAll=choices(r,r.logs.map((_,k)=>k));
  const output=done&&d.n+1===t.rounds.length?`<details class="px-output">
    <summary>Разобрать с наставником</summary>
    <p>Сохрани разбор до сдачи отчёта. В него войдут твой текст и выбранные протоколы. Не указывай личные данные.</p>
    <button class="btn" data-px-save>${icon('download',16)} Скачать разбор TXT</button>
    <div class="px-summary">${esc(report(t,d))}</div></details>`:'';
  const guide=d.help?`<aside class="px-help"><b>${d.help===1?'Подсказка':'Разбор мастера'}</b>
    <p>${esc(r.tip)}</p>${d.help===2?`<p>${esc(route)}. ${esc(r.answer)}. ${esc(r.calc)}</p><p>${esc(r.why)}</p>`:''}</aside>`:'';
  box.innerHTML=`<section class="px-brief"><b>${d.n?'Следующий дефект · '+(d.n+1):t.blind?(api.repeat?'Повтор · проверь причину заново':'Незнакомая заявка'):api.repeat?'Повтор · новые замеры':'Сообщение мастера'}</b><p>${esc(r.symptom)}</p>
   <small>Только учебные протоколы. Допуски из этой задачи нельзя переносить на машину. Реальные проверки выполняют с наставником по руководству конкретной модели.</small></section>
   ${prior}
   <div class="px-layout"><section class="panel px-book">
   <h2>${icon('journal',21)} Журнал проверок</h2>
   ${search?`<form class="px-ask"><label for="px-query">Что хочешь проверить?</label>
   <div><input type="text" id="px-query" maxlength="120" autocomplete="off" placeholder="Название узла или параметра" value="${esc(d.query)}"><button class="btn primary">Запросить</button></div>
   <p role="status" class="px-alert" data-px-alert></p><div class="px-clarify"></div></form>
   <details class="px-index"><summary>Как запросить протокол</summary>
   <p>Впиши название узла или параметра. Если сомневаешься в формулировке, выбери запись из описи мастерской.</p>
   <div class="px-choices">${choicesAll}</div></details>`:''}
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
   ${done?`<p class="px-found">${esc(r.result)}</p>${output}<button class="btn primary" data-px-forward>${d.n+1===t.rounds.length?'Сдать отчёт':'Продолжить поиск'} ${icon('next',17)}</button>`:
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
    function request(k){
      if(d.seen.includes(k)){
        $('[data-px-alert]').textContent='Запись уже в журнале. Можно отметить её как опорную.';
        if($('.px-index').open)$('.px-index').open=false;
        const check=$('[data-px-log="'+k+'"]');
        check.focus({preventScroll:true});
        check.closest('.px-record').scrollIntoView({block:'nearest'});
        return;
      }
      d.seen.unshift(k);d.query='';persist();draw();
      $('[data-px-alert]').textContent='Получено · '+r.logs[k].label;
      $('#px-query').focus({preventScroll:true});
    }
    const bind=container=>container.querySelectorAll('[data-px-request]').forEach(b=>b.onclick=()=>request(+b.dataset.pxRequest));
    bind($('.px-index'));
    $('.px-ask').onsubmit=e=>{
      e.preventDefault();
      const candidates=find(r.logs,d.query);
      const menu=$('.px-clarify');
      menu.replaceChildren();
      if(candidates.length===1){request(candidates[0]);return}
      $('[data-px-alert]').textContent=candidates.length?'Уточни, какую запись запросить.':'Нет такой записи. Проверь название или открой опись.';
      if(candidates.length){
        menu.innerHTML=choices(r,candidates);bind(menu);
        menu.querySelector('button').focus({preventScroll:true});
      }else $('#px-query').select();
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
        $('.px-control .px-alert').textContent=!v?'Напиши одно действие по образцу из инструкции. Не объединяй решения.':
          'Сопоставь условия, длительность, нагрузку и симптомы. Отличай отсутствие данных от подтверждённой неисправности.';
        return;
      }
      d.mode='conclusion';persist();draw();$('[data-px-forward]').scrollIntoView({block:'nearest'});
    };
  }else{
    if(output)$('[data-px-save]').onclick=()=>Lab.download('mechanic-'+t.id+'.txt',report(t,d));
    const forward=$('[data-px-forward]');
    forward.onclick=()=>{
      if(forward.disabled||!forward.isConnected)return;
      forward.disabled=true;
      if(output){
        api.finish(t.rounds.map(x=>x.answer+'.').join(' ')+' '+r.result);return;
      }
      const {initial,evidence,cause,decision,help}=d;
      d={...blank(d.n+1,branch),previous:{initial,evidence,cause,decision,help}};
      persist();draw();window.scrollTo(0,0);
    };
  }
 }
 draw();
}
window.ProModules.diagnosis={tasks,render};
})();
