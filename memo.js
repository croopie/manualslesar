(() => {
'use strict';
const {get,set,modal,esc,day,download,icon}=Lab;
const delay=600000, intervals=[1,3,7,14,30,60], now=()=>Date.now();
const samples=[
 ['Механика','Чем отличается болт М12 от ключа на 12?','М12 — номинальный диаметр метрической резьбы 12 мм. Размер ключа — расстояние между параллельными гранями головки. Одно число не определяет другое.','#course/l19'],
 ['КПП','Ведущая шестерня имеет 15 зубьев, ведомая 45. На входе 900 об/мин. Сколько на выходе?','Отношение 45 / 15 = 3. Ведомое колесо делает один оборот за три оборота ведущего. Получится 900 / 3 = 300 об/мин, направление пары внешнего зацепления меняется.','#garage/gearbox'],
 ['Гидравлика','Почему давление на манометре ещё не говорит о скорости штока?','Для движения нужно преодолеть нагрузку. Скорость зависит от расхода, который доходит до полости, и её площади. На упоре давление может быть высоким при нулевой скорости.','#hydraulics'],
 ['Дизель','Стартер крутит, двигатель не запускается. Доказана ли поломка топливного насоса?','Нет. Сначала отличаем трудный пуск от медленной прокрутки, уточняем температуру и историю работ. Нужны данные по частоте прокрутки и подаче топлива с условиями и допусками модели.','#workshop/fuel'],
 ['Союзы','Скажи двумя способами «Я остановился, потому что увидел утечку». Где причина, где результат?','I stopped because I saw a leak. I saw a leak, so I stopped. После because называю причину, после so — результат.','#a2'],
 ['Времена','Передай мастеру «Обычно насос работает тихо, но вчера он шумел».','The pump usually runs quietly, but it was noisy yesterday. Обычно — Present Simple, вчера — Past Simple. Союз but подчёркивает разницу.','#a2']
];
const cards=()=>Object.values(get('memo',{}));
const active=()=>cards().filter(c=>!c.archived);
const due=()=>active().filter(c=>c.due<=now()).sort((a,b)=>a.due-b.due);
const sourceOK=s=>typeof s==='string'&&s.length<450&&(!s||/^#[a-z0-9]+(?:\/[^\s"<>]*)?$/i.test(s));
const valid=db=>db&&typeof db==='object'&&!Array.isArray(db)&&Object.keys(db).length<=1800&&Object.entries(db).every(([id,c])=>
 /^m[a-z0-9]{5,48}$/.test(id)&&c?.id===id&&sourceOK(c.source)&&[c.question,c.answer,c.context,c.example].every(v=>typeof v==='string'&&v.length<=2400)&&
 c.question.trim()&&c.answer.trim()&&typeof c.archived==='boolean'&&[c.created,c.due,c.reviews,c.misses,c.overconfident,c.level].every(v=>Number.isSafeInteger(v)&&v>=0)&&c.due<=8640000000000000&&c.level<=intervals.length);
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
const label=t=>t<=now()?'Пора повторить':new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function save(card){
 const db=get('memo',{});db[card.id]=card;set('memo',db);
}
function open(seed={},editId=''){
 const edit=get('memo',{})[editId], item=edit||seed;
 const current=location.hash.startsWith('#memo')?'':location.hash;
 const source=item.source??current;
 const ctx=item.context||(!current?'Личные записи':document.querySelector('#heading h1')?.textContent);
 const body=modal(edit?'Изменить карточку':'Запомнить надолго',`
  <form class="memo-form"><p>Задайте себе один вопрос. Напишите ответ своими словами и придумайте, где он пригодится. Первое повторение через 10 минут.</p>
   <label>Тема<input type="text" name="context" maxlength="100" required value="${esc(ctx?.slice(0,100))}"></label>
   <label>Что я хочу вспомнить?<textarea name="question" rows="2" required maxlength="900" placeholder="Например, почему шток движется медленно?">${esc(item.question||'')}</textarea></label>
   <label>Короткий ответ и почему это так<textarea name="answer" rows="4" maxlength="2400" required placeholder="Попробуйте объяснить это коллеге простыми словами.">${esc(item.answer||'')}</textarea></label>
   <label>Мой пример или ошибка · по желанию<textarea name="example" rows="2" maxlength="850" placeholder="Я путал расход и давление. В следующий раз сравню…">${esc(item.example||'')}</textarea></label>
   <div class="flow-btns"><button class="btn primary">Сохранить карточку</button><button class="btn" type="button" data-cancel>Отмена</button></div>
   <div role="status"></div>
  </form>`);
 const form=body.querySelector('form'),dlg=document.querySelector('#overlay');
 body.querySelector('[data-cancel]').onclick=()=>dlg.close();
 form.onsubmit=e=>{
   e.preventDefault();
   const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
   const info=body.querySelector('[role=status]');
   if(!fields.context||!fields.question||!fields.answer){info.textContent='Заполните тему, вопрос и ответ.';return}
   if(norm(fields.question)===norm(fields.answer)){info.textContent='Сформулируйте вопрос так, чтобы ответ оставался скрытым.';return}
   const other=cards().find(c=>c.id!==editId&&norm(c.question)===norm(fields.question));
   if(other){
     info.innerHTML='Такой вопрос уже есть'+(other.archived?' в архиве':'')+'. <button type="button" class="text-link">Открыть сохранённую карточку</button>';
     info.querySelector('button').onclick=()=>open({},other.id);return;
   }
   if(!edit&&cards().length>=1800){info.textContent='Достигнут предел 1800 карточек. Скачайте копию и удалите ненужные карточки из архива.';return}
   const t=now();
   const reset=!edit||fields.question!==edit.question||fields.answer!==edit.answer||edit.archived;
   const entry={id:edit?.id||'m'+t.toString(36)+Math.random().toString(36).slice(2,9),created:edit?.created||t,archived:false,
     ...fields,source:sourceOK(source)?source:'',due:reset?t+delay:edit.due,level:reset?0:edit.level,
     reviews:edit?.reviews||0,misses:edit?.misses||0,overconfident:edit?.overconfident||0};
   save(entry);
   dlg.close();
   if(location.hash.startsWith('#memo'))Lab.route('memo');
   else {
     const toast=document.querySelector('#notice');
     toast.textContent='Карточка сохранена · '+label(entry.due);
     toast.classList.add('memo-toast');
     clearTimeout(open.timer);open.timer=setTimeout(()=>{toast.classList.remove('memo-toast');toast.textContent=''},3500);
   }
 };
 form.elements[item.question?'answer':'question'].focus();
}
function lessonCard(l){open({question:l.worked?l.practice:'Как объяснить своими словами тему «'+l.title+'»?',answer:l.worked||l.simple,context:l.group,source:'#course/'+l.id})}
function render(root,detail){
 let filter='active',needle='',last='',session=0;
 function home(){
  const all=cards(),pending=due(),available=active(),next=Math.min(...available.map(c=>c.due));
  const counts=available.filter(c=>c.level>=3).length;
  root.innerHTML=`<section class="panel memo-hero">
    <div><div class="eyebrow">Повторение по памяти</div>
    <h2>${pending.length?'Пора повторить · '+pending.length:available.length?'Повторения на сегодня':'С чего начать?'}</h2>
    <p>${pending.length?'Сначала объясните ответ самостоятельно. Потом сравните его с записью.':available.length?'Ближайшая карточка — '+label(next)+'. Можно потренироваться раньше срока без изменения расписания.':'Выберите готовый вопрос ниже или сохраните свою первую карточку. Кнопка с закладкой доступна и во время занятия.'}</p>
    <div class="flow-btns">${available.length?'<button class="btn primary" data-review>'+(pending.length?'Начать повторение':'Потренироваться')+'</button>':''}<button class="btn ${available.length?'':'primary'}" data-new>+ Своя карточка</button></div></div>
    <div class="memo-count"><strong>${available.length}</strong> в работе<br><b>${counts}</b> на интервале от недели<br><b>${available.reduce((s,c)=>s+c.overconfident,0)}</b> раз уверенность подвела</div></section>
   <details class="panel memo-method"><summary>Как работает память и зачем нужны интервалы</summary>
   <p><b>Сначала попытка.</b> Уберите конспект и воспроизведите ответ. Отметьте уверенность, затем сверьте смысл и единицы с проверенным источником. Исправьте ошибку и объясните, на каком шаге запутались.</p>
   <p><b>Затем перерыв.</b> Если всё вспомнили, следующие интервалы составят 1, 3, 7, 14, 30 и 60 дней. Частичный ответ возвращает к одному дню, промах — к 10 минутам. При сомнении срок не растёт дальше текущей ступени. При досрочной тренировке расписание сохраняется.</p>
   <p>Это самооценка. Программа не проверяет смысл ваших записей. Интервалы выбраны для этого курса. Исследования подтверждают пользу извлечения из памяти и распределённой практики, универсального графика нет.</p>
   <p><a href="https://doi.org/10.1111/j.1467-9280.2006.01693.x" target="_blank" rel="noreferrer">Roediger и Karpicke, 2006</a> · <a href="https://doi.org/10.1037/0033-2909.132.3.354" target="_blank" rel="noreferrer">Cepeda и соавторы, 2006</a></p>
   </details>
   <details class="panel memo-method" ${all.length?'':'open'}><summary>Примеры для первой недели</summary>
    <div class="memo-grid">${samples.map(([name,q],i)=>'<button class="memo-sample" data-sample="'+i+'"><span class="eyebrow">'+name+'</span><b>'+q+'</b><span class="text-link">Разобрать и сохранить →</span></button>').join('')}</div></details>
   <div class="dash-title"><h2>Мои карточки</h2>${all.length?'<button class="text-link" data-export>Скачать в TXT</button>':''}</div>
   <div class="filter-row"><input type="search" aria-label="Поиск в записях" placeholder="Тема, вопрос или слово"><select aria-label="Отбор карточек"><option value="active">В работе</option><option value="due">Пора повторить</option><option value="hard">С ошибками</option><option value="archive">Архив</option></select></div><div class="memo-list"></div>`;
  const input=root.querySelector('input'),select=root.querySelector('select');
  function list(){
   const rows=all.filter(c=>(filter==='archive'?c.archived:!c.archived&&(filter!=='due'||c.due<=now())&&(filter!=='hard'||c.misses))&&norm([c.question,c.answer,c.context,c.example].join(' ')).includes(norm(needle))).sort((a,b)=>a.due-b.due);
   root.querySelector('.memo-list').innerHTML=rows.map(c=>`<article class="panel" data-card="${c.id}">
    <span class="eyebrow">${esc(c.context)} · ${c.archived?'Архив':label(c.due)}</span><h3>${esc(c.question)}</h3>
    <p class="muted fine">Повторов — ${c.reviews} · Ошибок — ${c.misses}</p>
    <div class="flow-btns">${c.archived?'<button class="btn" data-act="restore">Вернуть</button><button class="btn" data-act="delete">Удалить</button>':'<button class="btn light" data-act="recall">Вспомнить</button><button class="btn" data-act="edit">Изменить</button><button class="text-link" data-act="archive">В архив</button>'}</div></article>`).join('')||'<p class="muted">Нет карточек в этом списке.</p>';
  }
  input.value=needle;select.value=filter;
  input.oninput=()=>{needle=input.value;list()};select.onchange=()=>{filter=select.value;list()};list();
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-new'))return open();
   if(b.hasAttribute('data-review'))return recall((due()[0]||available[0]));
   if(b.hasAttribute('data-export'))return download('mechanic-cards.txt',all.map(c=>[c.context,c.question,c.answer,c.example,c.source].join('\n')).join('\n\n'));
   if(b.dataset.sample!=null){const [context,question,answer,source]=samples[+b.dataset.sample];return open({context,question,answer,source})}
   const id=b.closest('[data-card]')?.dataset.card;if(!id)return;
   const card=get('memo',{})[id];
   switch(b.dataset.act){
    case 'edit':return open({},id);
    case 'recall':return recall(card);
    case 'archive':case 'restore':card.archived=!card.archived;save(card);return home();
    case 'delete':{
     const popup=modal('Удалить из архива?', '<p>'+esc(card.question)+'</p><p>Восстановить запись можно только из резервной копии.</p><button class="btn" data-remove>Удалить безвозвратно</button>');
     popup.querySelector('[data-remove]').onclick=()=>{const db=get('memo',{});delete db[id];set('memo',db);document.querySelector('#overlay').close();home()};break;
    }
   }
  };
 }
 function recall(c){
  root.onclick=null;
  const early=c.due>now();
  root.innerHTML=`<section class="panel memo-recall"><div class="row-flex"><span class="eyebrow">${esc(c.context)} · ${early?'Досрочная тренировка':'По памяти'}</span><button class="text-link" data-back>К списку</button></div>
   <h2>${esc(c.question)}</h2>
   <form class="memo-form"><label>Ваш ответ<textarea maxlength="2400" rows="3" placeholder="Попробуйте без подсказки" required></textarea></label>
   <fieldset><legend>Насколько уверены?</legend><label><input type="radio" name="certainty" value="low" required> Сомневаюсь</label><label><input type="radio" name="certainty" value="high" required> Уверен</label></fieldset>
   <div class="flow-btns"><button class="btn primary">Сверить с записью</button><button type="button" class="btn" data-forgot>Не помню</button></div></form></section>`;
  window.scrollTo(0,0);
  const box=root.querySelector('.memo-recall'),form=box.querySelector('form'),input=form.querySelector('textarea');
  box.querySelector('[data-back]').onclick=home;
  function reveal(forgot){
   const sure=form.elements.certainty.value==='high',attempt=input.value.trim();
   const steps=Math.min(intervals.length,c.level+1);
   const level=sure?steps:Math.max(1,c.level);
   form.outerHTML=`<div class="memo-comparison"><div><b>Мой ответ</b><p>${esc(attempt||'Не вспомнил')}</p></div><div><b>Запись для сверки</b><p>${esc(c.answer)}</p>${c.example?'<p>'+esc(c.example)+'</p>':''}</div></div>
    <p>${early?'Тренировка до срока. Расписание не изменится.':'Сверьте ключевую мысль и условия. Выберите честную оценку.'}</p>
    <label>Что перепутал или как объясню иначе?<textarea rows="2" maxlength="850" placeholder="По желанию. Обновит поле «Мой пример или ошибка»."></textarea></label>
    <div class="flow-btns"><button class="btn" data-grade="0">Не вспомнил${early?'':' · 10 мин'}</button>${forgot?'':'<button class="btn" data-grade="1">Частично'+(early?'':' · 1 дн.')+'</button><button class="btn primary" data-grade="2">Верно'+(early?'':' · '+intervals[level-1]+' дн.')+'</button>'}</div>`;
   box.querySelectorAll('[data-grade]').forEach(btn=>btn.onclick=()=>{
    const grade=+btn.dataset.grade;
    const update=box.querySelector('textarea').value.trim();if(update)c.example=update;
    if(!early){
      c.reviews++;if(grade<2){c.misses++;if(sure)c.overconfident++}
      c.level=grade===2?level:grade;
      c.due=now()+(grade?intervals[c.level-1]*day:delay);session++;
    }
    save(c);last=c.context;
    const pending=due(),next=pending.find(x=>x.context!==last)||pending[0];
    box.innerHTML=`<span class="eyebrow">${early?'Без изменения интервала':'За этот подход · '+session}</span>
     <h2>Следующий повтор</h2><p>${label(c.due)}</p><div class="flow-btns">${next?'<button class="btn primary" data-next>Дальше · '+pending.length+'</button>':''}<button class="btn" data-home>К карточкам</button>${c.source?'<a class="text-link" href="'+esc(c.source)+'">К источнику ↗</a>':''}</div>`;
    box.querySelector('[data-home]').onclick=home;
    if(next)box.querySelector('[data-next]').onclick=()=>recall(next);
   });
  }
  form.querySelector('[data-forgot]').onclick=()=>reveal(true);
  form.onsubmit=e=>{e.preventDefault();if(input.value.trim())reveal(false);else input.focus()};
 }
 if(detail==='review'&&due().length)recall(due()[0]);else home();
}
window.Memo={open,valid,due,active,lessonCard,render};
})();
