(() => {
'use strict';
const {get,set,shuffle,esc,icon}=Lab;
const questions=new Map(lessons.flatMap(l=>l.quiz.map((q,i)=>[l.id+'-'+i,{l,q}])));
const empty=()=>({mistakes:{},attempts:0,history:[]});
const data=()=>get('coach',empty());
const natural=v=>Number.isSafeInteger(v)&&v>=0;
const time=v=>natural(v)&&v<=8640000000000000;
const obj=(v,names)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>names.includes(k));
const validPick=(k,i)=>questions.has(k)&&natural(i)&&i<questions.get(k).q.options.length;
const matches=(k,i)=>questions.get(k).q.correct===i;
const historySize=12, examSize=8;
function valid(d){
  return !!(obj(d,['mistakes','attempts','history'])&&natural(d.attempts)
    &&obj(d.mistakes,[...questions.keys()])&&Object.entries(d.mistakes).every(([k,x])=>
      obj(x,['at','chosen','misses','fixedAt','mode'])&&time(x.at)&&time(x.fixedAt)&&
      validPick(k,x.chosen)&&!matches(k,x.chosen)&&natural(x.misses)&&x.misses>0&&['course','exam'].includes(x.mode))
    &&Array.isArray(d.history)&&d.history.length===Math.min(d.attempts,historySize)
    &&d.history.every(h=>obj(h,['at','score','answers'])&&time(h.at)&&natural(h.score)&&
      Array.isArray(h.answers)&&h.answers.length>=2&&h.answers.length<=examSize&&
      h.answers.every(a=>obj(a,['key','pick'])&&validPick(a.key,a.pick))&&
      new Set(h.answers.map(a=>questions.get(a.key).l.id)).size===h.answers.length&&
      h.score===h.answers.filter(a=>matches(a.key,a.pick)).length));
}
function mark(d,key,pick,mode,at){
  const old=d.mistakes[key];
  if(!matches(key,pick))d.mistakes[key]={at,chosen:pick,misses:(old?.misses||0)+1,fixedAt:0,mode};
  else if(old&&!old.fixedAt)old.fixedAt=at;
}
function record(l,q,i){
  const k=l.id+'-'+l.quiz.findIndex(item=>item===q||item.q===q.q);
  if(!validPick(k,i))return;
  const d=data();
  if(matches(k,i)&&!d.mistakes[k])return;
  mark(d,k,i,'course',Date.now());
  set('coach',d);
}
const date=at=>new Date(at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const url=l=>'#course/'+l.id;
const review=l=>'#course/review-'+l.id;
const tracks=[
  ['Механика',/^(Механика|Детали и соединения|Инструмент и измерения|Математика механика|Безопасная работа)/],
  ['Гидравлика',/^Гидравлика/], ['КПП и трансмиссия',/^(КПП|Трансмиссия)/], ['Дизельный двигатель',/^Дизель/]
];
function profile(){
  const d=data(), states=get('lessons',{}), a2=get('a2',{}), now=Date.now();
  const errors=Object.entries(d.mistakes).sort((a,b)=>b[1].at-a[1].at);
  const gaps=new Set(errors.filter(([,m])=>!m.fixedAt).map(([key])=>questions.get(key).l.id));
  const failed=l=>gaps.has(l.id)||(states[l.id]?.tried&&!states[l.id].passed);
  const classes=lessons.map(l=>{
    const s=states[l.id], status=failed(l)?'gap':s?.due<=now?'due':s?.passed?'done':s?'started':'new';
    return {l,title:l.title,status,href:status==='due'?review(l):url(l)};
  });
  const map=tracks.map(([title,pattern])=>({title,rows:classes.filter(x=>pattern.test(x.l.group))}));
  const lang=a2Units.map(t=>{
    const tests=t.rows.slice(3);
    const weak=tests.some(r=>a2.weak?.includes(r.id));
    const progress=tests.filter(r=>a2.passed?.includes(r.id)).length;
    const trained=t.rows.slice(0,3).filter(r=>a2.practice?.includes(r.id)).length;
    const status=weak?'gap':progress===tests.length?'done':trained||progress?'started':'new';
    return {t,title:t.title,href:'#a2/'+t.id,status,trained,progress,total:tests.length};
  });
  map.push({title:'Английский · шаг к A2',rows:lang});
  const known=classes.filter(x=>states[x.l.id]?.tried||states[x.l.id]?.passed);
  return {d,states,a2,classes,errors,map,lang,known};
}
function plan(p){
  const {classes,lang,states}=p;
  const due=classes.filter(x=>x.status==='due').sort((a,b)=>states[a.l.id].due-states[b.l.id].due);
  const gaps=classes.filter(x=>x.status==='gap').sort((a,b)=>(states[b.l.id]?.at||0)-(states[a.l.id]?.at||0));
  const pending=Memo.due().length;
  const weak=lang.find(x=>x.status==='gap');
  const atlasErrors=get('atlas',{}).errors||[];
  const part=atlasItems.find(x=>atlasErrors.includes(x.id));
  const dx=get('diagnostics',{});
  const unfinished=diagnosticCases.find(c=>{
    const s=dx[c.id],r=s?.runs?.[s.current];
    return r?.step<3&&r.mistakes.length;
  });
  const first=classes.find(x=>x.status==='started'&&x.l.group==='Безопасная работа')||
    classes.find(x=>x.l.group==='Безопасная работа'&&x.status==='new');
  const priorities=p.map.slice(0,4).map(t=>t.rows).sort((a,b)=>
    a.filter(x=>x.status==='done').length/a.length-b.filter(x=>x.status==='done').length/b.length);
  const learn=first||classes.find(x=>x.status==='started')||
    priorities.flat().find(x=>x.status==='new')||classes.find(x=>x.status==='new');
  const practice=lang.find(x=>x.trained>0&&x.trained<3&&x.status==='started')||
    lang.find(x=>x.trained<3&&x.status!=='done');
  const today=[];
  function add(x,reason){
    if(x&&!today.some(r=>r.href===x.href))today.push({title:x.title,href:x.href,reason});
  }
  const photos=window.Damage?.summary();
  if(photos?.due)add({title:'Дефектовка по фото',href:'#damage/review'},'Пора повторить снимки · '+photos.due+'. Снова найдите признак и выберите проверку.');
  add(gaps[0],'Вернитесь к теме с ошибкой. Объясните решение и пройдите проверку ещё раз.');
  add(due[0],'Пришло время повторить урок по памяти. Сначала ответьте без конспекта.');
  if(pending)add({title:'Повторить карточки',href:'#memo/review'},'К повторению сегодня — '+pending+'. Попробуйте вспомнить ответ до подсказки.');
  add(weak,'В проверке A2 возникла трудность. Разберите модель и напишите свой пример.');
  if(unfinished)add({title:unfinished.title,href:'#workshop/'+unfinished.id},'В заявке остались ошибки. Снова сопоставьте замеры и предельные значения.');
  if(part)add({title:part.ru,href:'#atlas/'+part.id},'В атласе осталась ошибка. Назовите отличительный признак этой детали.');
  if(!today.length)add(learn,learn?.status==='started'?'Вы открыли урок, но ещё не прошли проверку.':'Следующий урок. Разберите пример, затем решите задачу своими словами.');
  if(!weak)add(practice||{title:'Написать шесть фраз',href:'#a2/mix'},practice?'Потренируйте английский на примере из мастерской.':'Проверьте порядок слов, времена и союзы без подсказок.');
  if(!gaps.length&&!due.length&&p.known.length>=2)add({title:'Смешанный экзамен',href:'#coach/exam'},'Проверьте себя на вопросах из разных пройденных уроков.');
  add(learn,'Новая практика по вашему маршруту.');
  add({title:'Заявка без подсказок',href:'#workshop/exam'},'Проверьте, какие измерения помогут отличить одну неисправность от другой.');
  return today.slice(0,3);
}
function agenda(p){
  return '<section class="panel co-list"><h2>На сегодня</h2><p class="muted">План меняется после проверок и по мере наступления сроков повторения.</p>'+
    plan(p).map((r,i)=>'<a class="co-task" href="'+r.href+'"><b>0'+(i+1)+'</b><span><strong>'+esc(r.title)+'</strong><small>'+esc(r.reason)+'</small></span>'+icon('next',18)+'</a>').join('')+'</section>'+
    '<section class="panel"><h2>Что проверить дальше</h2><p>Уроков с попыткой — '+p.known.length+'. Исправленные ответы остаются в журнале, чтобы вы могли объяснить своё решение через несколько дней.</p><div class="flow-btns"><a class="btn light" href="#coach/errors">Разобрать ошибки</a><a class="btn" href="#coach/map">К карте знаний</a></div></section>';
}
const statuses={gap:'Разобрать',due:'Повторить',started:'Начато',new:'Не изучено',done:'Проверено'};
function knowledge(p){
  return '<section class="panel co-map"><h2>Карта знаний</h2><p class="muted">В основных направлениях отмечены уроки с успешной проверкой, в английском — темы со всеми самостоятельно написанными фразами. Откройте направление для разбора.</p>'+
    p.map.map(t=>{
      const n=status=>t.rows.filter(r=>r.status===status).length;
      const done=n('done')+n('due');
      const count=t.rows.length;
      return '<details><summary>'+esc(t.title)+' · '+done+' из '+count+'<progress max="'+count+'" value="'+done+'" aria-label="'+esc(t.title)+'"></progress>'+
        '<small>Не изучено · '+n('new')+' &nbsp; Начато · '+n('started')+' &nbsp; Разобрать · '+n('gap')+(n('due')?' &nbsp; Повторить · '+n('due'):'')+'</small></summary>'+
        t.rows.map(r=>'<a href="'+r.href+'"><span>'+esc(r.title)+(r.t?'<small>Тренировка '+r.trained+'/3 · письменно '+r.progress+'/'+r.total+'</small>':'')+'</span><b class="co-'+r.status+'">'+statuses[r.status]+'</b></a>').join('')+'</details>';
    }).join('')+'</section>';
}
function journal(p){
  const current=[], fixed=[];
  function add(arr,section,title,detail,body,href,key){
    arr.push('<details><summary><span class="eyebrow">'+esc(section)+'</span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></summary><p>'+esc(body)+'</p><div class="flow-btns"><a class="btn light" href="'+href+'">К материалу</a>'+
      (key?'<button class="btn" data-co-card="'+key+'">В карточки</button>':'')+'</div></details>');
  }
  for(const [k,m] of p.errors){
    const {l,q}=questions.get(k);
    add(m.fixedAt?fixed:current,m.mode==='course'?'Урок':'Смешанный экзамен',q.q,
      l.title+' · ошибок '+m.misses+' · '+date(m.at)+(m.fixedAt?' · исправлено '+date(m.fixedAt):''),
      'Ваш ответ — «'+q.options[m.chosen]+'». Верный ответ — «'+q.options[q.correct]+'». '+q.why,url(l),k);
  }
  for(const r of p.classes.filter(r=>r.status==='gap')){
    if(!p.errors.some(([k,m])=>!m.fixedAt&&questions.get(k).l.id===r.l.id))
      add(current,'Урок',r.title,'Проверка урока не пройдена. Отдельные ответы не сохранены.',r.l.simple,r.href);
  }
  for(const {t} of p.lang)for(const r of t.rows)if(p.a2.weak?.includes(r.id))
    add(current,'Английский',r.ru,t.title,'Один из вариантов — '+r.en+' '+t.rule,'#a2/'+t.id);
  const atlas=get('atlas',{}).errors||[];
  for(const part of atlasItems.filter(x=>atlas.includes(x.id)))
    add(current,'Атлас',part.ru,part.en,part.compare||part.purpose,'#atlas/'+part.id);
  const dx=get('diagnostics',{});
  for(const c of diagnosticCases){
    dx[c.id]?.runs?.forEach((r,i)=>{
      if(!r?.mistakes?.length)return;
      const items=[...new Set(r.mistakes)];
      add(r.step===3?fixed:current,'Диагностика',c.title,'Вариант '+(i+1)+' · ошибок '+r.mistakes.length+(r.step===3?' · заявка закрыта':''),items.join(' '),'#workshop/'+c.id);
    });
  }
  return '<section class="panel co-log"><h2>Журнал ошибок</h2><p class="muted">Откройте вопрос, когда попробуете ответить по памяти. Подробности старых попыток доступны, если тренажёр их сохранил.</p>'+
    (current.length?'<h3>К разбору · '+current.length+'</h3>'+current.join(''):'<p>Нет открытых ошибок. После проверки урока здесь появятся вопросы для разбора.</p>')+
    (fixed.length?'<h3>Исправленные ответы и закрытые заявки · '+fixed.length+'</h3>'+fixed.join(''):'')+'</section>';
}
function examIntro(p){
  const n=p.known.length;
  return '<section class="panel"><h2>Смешанный экзамен</h2><p>'+(n>=2?'Вопросов в попытке — '+Math.min(n,examSize)+'. По одному из разных уроков, где вы уже проходили проверку. Сложные вопросы возвращаются чаще. Ответы и разбор появятся после сдачи всего набора.':
    'Сначала пройдите проверку хотя бы в двух разных уроках. Сейчас проверено тем — '+n+'.')+'</p><p class="muted">Экзамен обновляет журнал ошибок. Зачёты уроков и сроки повторения остаются прежними.</p><div class="flow-btns">'+
    (n>=2?'<button class="btn primary" data-co-start>Начать экзамен</button>':'<a class="btn primary" href="#course">К урокам</a>')+
    '<a class="btn" href="#a2/mix">Письменная проверка A2</a></div></section>'+
    (p.d.history.length?'<section class="panel co-history"><h2>Мои попытки · '+p.d.attempts+'</h2><p>Сохранены последние результаты, до '+historySize+' попыток.</p>'+
      p.d.history.map((r,i)=>'<button data-co-result="'+i+'"><span>'+date(r.at)+'</span><strong>'+r.score+' из '+r.answers.length+' →</strong></button>').join('')+'</section>':'');
}
function sample(p){
  const pool=shuffle(p.known);
  const difficult=pool.filter(x=>x.status==='gap'||x.status==='due');
  const size=Math.min(examSize,pool.length);
  const chosen=difficult.slice(0,Math.ceil(size/2));
  const rest=pool.filter(x=>!chosen.includes(x));
  while(chosen.length<size){
    const i=rest.findIndex(r=>!chosen.some(x=>x.l.group===r.l.group));
    chosen.push(rest.splice(Math.max(0,i),1)[0]);
  }
  return shuffle(chosen).map(({l})=>{
    const ids=shuffle(l.quiz.map((_,i)=>l.id+'-'+i));
    return ids.find(k=>p.d.mistakes[k]&&!p.d.mistakes[k].fixedAt)||ids[0];
  });
}
function formHTML(keys){
  return '<form class="lesson-quiz panel co-exam"><h2>Проверка по памяти</h2><p>Ответьте на все вопросы и сдайте работу. Если уйдёте со страницы, черновик не сохранится.</p>'+
    keys.map((k,i)=>{
      const {q}=questions.get(k);
      return '<fieldset><legend>'+(i+1)+'. '+esc(q.q)+'</legend>'+
        shuffle(q.options.map((s,v)=>'<label><input type="radio" name="q'+i+'" value="'+v+'" required> <span>'+esc(s)+'</span></label>')).join('')+'</fieldset>';
    }).join('')+'<div class="flow-btns"><button class="btn primary" type="submit" disabled>Сдать работу</button><span role="status">0 из '+keys.length+'</span></div></form>';
}
function resultHTML(h){
  return '<section class="panel co-report"><span class="eyebrow">'+date(h.at)+'</span><h2>Результат · '+h.score+' из '+h.answers.length+'</h2><p>Сравните объяснения со своим ходом мысли.</p>'+
    h.answers.map(({key,pick},i)=>{
      const {q,l}=questions.get(key),ok=matches(key,pick);
      return '<article><h3>'+(i+1)+'. '+esc(q.q)+'</h3><div class="learn-box '+(ok?'good':'retry')+'"><strong>'+(ok?'Верно':'Ваш ответ — '+esc(q.options[pick]))+'</strong><p>'+esc(q.options[q.correct])+'. '+esc(q.why)+'</p></div><div class="flow-btns"><a class="text-link" href="'+url(l)+'">'+esc(l.title)+' →</a><button class="text-link" data-co-card="'+key+'">В карточки</button></div></article>';
    }).join('')+'<div class="flow-btns"><button class="btn light" data-co-home>К попыткам</button><a class="btn" href="#coach/errors">Журнал ошибок</a></div></section>';
}
window.renderCoach=(root,detail='')=>{
  const pages={'':['Сегодня',agenda],map:['Карта знаний',knowledge],errors:['Ошибки',journal],exam:['Экзамен',examIntro]};
  const view=Object.hasOwn(pages,detail)?detail:'';
  root.innerHTML='<div class="coach"><nav class="tabs" aria-label="Мой план">'+Object.entries(pages).map(([k,[name]])=>
    '<button type="button" data-go="coach" data-detail="'+k+'" '+(k===view?'class="active" aria-current="page"':'')+'>'+name+'</button>').join('')+
    '</nav><div class="co-content"></div></div>';
  const box=root.querySelector('.co-content');
  const home=()=>{
    box.innerHTML=pages[view][1](profile());
    if(view===''){
      const block=document.createElement('section');
      box.append(block);
      JournalDB.list().then(rows=>{
        if(block.isConnected&&rows.length){block.className='panel';ShiftCoach.plan(block,rows)}
      }).catch(()=>{});
    }
  };
  const top=()=>root.scrollIntoView({block:'start'});
  function start(){
    const keys=sample(profile());
    if(keys.length<2)return home();
    box.innerHTML=formHTML(keys);
    const form=box.querySelector('form'),submit=form.querySelector('button');
    form.onchange=()=>{
      const n=form.querySelectorAll(':checked').length;
      submit.disabled=n!==keys.length;
      form.querySelector('[role=status]').textContent=n+' из '+keys.length;
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(submit.disabled)return;
      submit.disabled=true;
      const at=Date.now(), fd=new FormData(form),d=data();
      const answers=keys.map((key,i)=>({key,pick:Number(fd.get('q'+i))}));
      for(const {key,pick} of answers)mark(d,key,pick,'exam',at);
      const entry={at,answers,score:answers.filter(a=>matches(a.key,a.pick)).length};
      d.attempts++;
      d.history=[entry,...d.history].slice(0,historySize);
      set('coach',d);
      box.innerHTML=resultHTML(entry);
      top();
    };
  }
  box.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-co-start')){start();top()}
    if(b.hasAttribute('data-co-home')){home();top()}
    if(b.hasAttribute('data-co-result')){
      const entry=data().history[+b.dataset.coResult];
      if(entry)box.innerHTML=resultHTML(entry);
      top();
    }
    if(b.hasAttribute('data-co-card')){
      const {q,l}=questions.get(b.dataset.coCard);
      Memo.open({question:q.q,answer:q.options[q.correct]+'. '+q.why,context:l.title,source:url(l)});
    }
  };
  home();
};
window.Coach={record,valid,next:()=>plan(profile())[0]};
})();
