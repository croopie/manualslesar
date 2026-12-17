(() => {
'use strict';
const {get,set,esc,shuffle,icon,route,day}=Lab;
const partMap={l01:'engine',l03:'spring',l05:'hose',l06:'brake',l10:'spanner',l11:'cylinder',l12:'pump',l13:'spanner',l14:'bolt',l19:'nut',l20:'bolt',l21:'bearing',l23:'filter',l24:'gear',l25:'piston',l26:'engine',l28:'injector',l29:'filter',l30:'radiator',l33:'driveshaft',l35:'spring',l36:'track',l37:'fuse',l38:'battery',l40:'starter',l41:'relay',l43:'brake',l45:'brake',l47:'brake',l48:'brake',l49:'pump',l50:'pump',l51:'cylinder',l52:'valve',l54:'pump'};
const figureNames=[['порш','piston'],['шатун','rod'],['коленвал','crankshaft'],['наддув','turbo'],['турбин','turbo'],['охлажд','radiator'],['впрыск','injector'],['форсунк','injector'],['фильтр','filter'],['звена','track'],['гусен','track'],['батаре','battery'],['аккумулятор','battery'],['заряд','alternator'],['стартер','starter'],['предохранител','fuse'],['тормоз','brake'],['реле','relay'],['давлени','cylinder'],['насос','pump'],['клапан','valve'],['цилиндр','cylinder'],['шланг','hose'],['кардан','driveshaft'],['рессор','spring'],['двигател','engine']];
const garageRoutes={road01:'roller',road02:'dozer',road03:'excavator',road04:'loader',road05:'paver',road06:'grader',truck01:'dump',truck02:'tractor',truck03:'dump',truck04:'tractor',truck05:'tractor',truck06:'trailer'};
const garageId=l=>garageRoutes[l.id]||(/КПП|Трансмиссия/.test(l.group)?'gearbox':/Дизель/.test(l.group)?'diesel':/Гидравлика/.test(l.group)?'hydraulic':'');
window.figureFor=l=>['l01','l03','l06','truck01','truck02','truck05','truck06','road05','road06','l43','l47'].includes(l.id)?null:l.id.startsWith('spec')?l.visual:partMap[l.id]||l.visual||figureNames.find(([s])=>l.title.toLowerCase().includes(s))?.[1];
const groupSources=['hse','arithmetic','bennett','skf','cummins','bennett','ohm','brakes','pressure','cummins','volvoce','volvo','pressure'];
window.lessonSource=l=>resources.find(r=>r.id===(l.source||groupSources[[...new Set(lessons.map(m=>m.group))].indexOf(l.group)]))||resources[0];
const mr=id=>get('lessons',{})[id];
const badge=l=>{const item=mr(l.id);return !item?'':item.passed&&item.retained?'Вспомнил после перерыва':item.passed?'Решил сам':item.tried?'Разобрать ошибки':'Открыл'};
const ids=l=>lessons.indexOf(l);
const navBtn=(l,text)=>'<button class="btn primary" data-go="course" data-detail="'+l.id+'">'+text+icon('next',17)+'</button>';
function evidence(l,good,blind){
 const all=get('lessons',{}),old=all[l.id]||{},now=Date.now(),late=blind&&old.passed&&old.due<=now;
 let retained=good?(old.retained||0)+(late?1:0):0;
 const due=good?(old.passed&&!late?Math.max(old.due,old.due<=now?now+day:0):now+day*[1,3,7,14,30][Math.min(4,retained)]):now+day;
 all[l.id]={tried:(old.tried||0)+1,first:old.first??good,passed:good,retained,due,at:now};set('lessons',all);return all[l.id]
}
// Both the career and the reading view require the same two independent answers.
window.scoreLesson=(l,picks,blind=false)=>{
 if(picks.length!==l.quiz.length||!l.quiz.every((q,k)=>Number.isInteger(picks[k])&&picks[k]>=0&&picks[k]<q.options.length))throw Error('Нет ответа на вопрос');
 l.quiz.forEach((q,k)=>Coach.record(l,q,picks[k]));
 return evidence(l,l.quiz.every((q,k)=>picks[k]===q.correct),blind);
};
function lesson(root,l,review=false){
 const prev=ids(l)-1,after=lessons[ids(l)+1],art=figureFor(l),source=lessonSource(l);
 const item=atlasItems.find(p=>p.id===art);
 const entry=get('lessons',{});if(!entry[l.id]){entry[l.id]={seen:true};set('lessons',entry)}
 const top='<div class="lesson-top"><a href="#course" class="text-link">'+icon('back',17)+' К маршруту</a><span class="muted">Урок '+(prev+2)+' / '+lessons.length+'</span></div>';
 document.querySelector('#heading').innerHTML='<div class="eyebrow" style="margin-bottom:9px">'+esc(l.group)+'</div><h1>'+esc(l.title)+'</h1>';
 function read(){
 review=false;
 root.innerHTML=top+`<div class="lesson-columns"><article class="panel reading">
 <div class="learn-box"><h3>Простыми словами</h3><p>${esc(l.simple)}</p></div>
 <h2>Как это работает</h2><p>${esc(l.theory)}</p>
 <h2>Разберём пример</h2><p>${esc(l.example)}</p>
 <div class="task-box"><span class="eyebrow">Ваша очередь</span><p>${esc(l.practice)}</p>${l.worked?'<details class="worked"><summary>Сверить своё решение</summary><p>'+esc(l.worked)+'</p></details>':''}</div>
 <div class="english-line"><strong lang="en">${esc(l.en)}</strong><p>${esc(l.ru)}</p></div>
 <div class="flow-btns"><button class="btn primary" id="test-lesson">Проверить себя ${icon('next',17)}</button>${after?'<button class="btn" data-go="course" data-detail="'+after.id+'">Читать дальше</button>':''}</div>
 <p class="muted fine">Два задания без подсказок. Ответы и объяснения откроются вместе после проверки.</p>
 </article><aside class="reading-side">${item?`<section class="panel"><span class="eyebrow">Из атласа</span><div class="study-art">${partArt(item.id)}</div><h3>${esc(item.ru)}</h3><strong class="muted">${esc(item.en)}</strong><p>${esc(item.purpose)}</p><button class="text-link" data-go="atlas" data-detail="${item.id}">К карточке узла ${icon('next',15)}</button></section>`:''}
 ${garageId(l)?'<section class="panel"><h3>Как это устроено</h3><p>'+esc(garagePrint.find(g=>g.id===garageId(l))?.title)+'</p><a class="text-link" href="#garage/'+garageId(l)+'">Изучить узлы в гараже →</a></section>':''}
 <section class="panel"><h3>Для углубления</h3><p>${esc(source.start)}</p><a href="${source.url}" rel="noreferrer" target="_blank">${esc(source.title)} ↗</a></section>
 <section class="panel"><h3>Закрепить на практике</h3><p>${esc(badge(l)||'Начните с разбора примера, затем попробуйте объяснить решение вслух.')}</p>
 <div class="flow-btns">${/гидравл/i.test(l.group)?'<a class="btn light" href="#hydraulics">На стенд</a>':''}<a class="btn" href="#math">Счёт и шкалы</a><a class="btn" href="#workshop">Диагностика</a></div></section>
 </aside></div>`;
 mountCircuit(root,l.id);addSitePlan(root,l.id);
 const cardBtn=document.createElement('button');cardBtn.className='text-link';cardBtn.innerHTML=icon('bookmark',17)+' Сохранить вопрос для повторения';cardBtn.onclick=()=>Memo.lessonCard(l);
 root.querySelector('.task-box').append(cardBtn);
 root.querySelector('#test-lesson').onclick=test;
 window.scrollTo(0,0)
 }
 function test(){
 const qs=shuffle(l.quiz);
 root.innerHTML=top+'<form class="panel lesson-quiz"><div class="eyebrow">Самостоятельная попытка</div><h2>Примените знания</h2>'+qs.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+esc(q.q)+'</legend>'+shuffle(q.options.map((v,k)=>({v,k}))).map(({v,k})=>'<label><input type="radio" name="q'+i+'" value="'+k+'"> <span>'+esc(v)+'</span></label>').join('')+'<div class="explain"></div></fieldset>').join('')+'<div class="flow-btns"><button class="btn primary" id="score" disabled>Проверить ответы</button><button class="btn" type="button" id="return">Вернуться к уроку</button></div><div id="result" role="status"></div></form>';
 const form=root.querySelector('form'),send=form.querySelector('#score');form.querySelector('#return').onclick=read;
 form.onchange=()=>send.disabled=qs.some((q,i)=>!form.querySelector('input[name="q'+i+'"]:checked'));
 form.onsubmit=e=>{
 e.preventDefault();if(send.disabled)return;send.disabled=true;send.hidden=true;
 const answers=new FormData(form);let count=0;
 form.querySelectorAll('fieldset').forEach((el,i)=>{el.disabled=true;const q=qs[i],ok=+answers.get('q'+i)===q.correct;if(ok)count++;
 el.querySelector('.explain').innerHTML='<div class="learn-box '+(ok?'good':'retry')+'"><strong>'+(ok?'Верно':'Разберём ошибку')+'</strong><p>'+esc(q.options[q.correct])+'. '+esc(q.why)+'</p></div>'});
 const record=scoreLesson(l,l.quiz.map(q=>+answers.get('q'+qs.indexOf(q))),review);
 form.querySelector('#result').innerHTML='<h3>'+count+' из '+qs.length+' · '+(record.passed?'Самостоятельная проверка пройдена':'Повторите сложный момент')+'</h3><p>'+(record.passed?'Вернитесь к теме '+new Date(record.due).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'. Повторение сразу не повышает оценку памяти.':'Прочитайте объяснения. Следующая попытка начнётся из урока.')+'</p><div class="flow-btns">'+(record.passed&&after?navBtn(after,'Следующий урок'):'')+'<a class="btn" href="#progress">Мои результаты</a></div>';
 qs.forEach((q,i)=>{
  if(+answers.get('q'+i)===q.correct)return;
  const b=document.createElement('button');b.type='button';b.className='btn light';b.textContent='В карточки · вопрос '+(i+1);
  b.onclick=()=>Memo.open({question:q.q,answer:q.options[q.correct]+'. '+q.why,example:'Мой ответ был «'+q.options[+answers.get('q'+i)]+'».',context:l.title,source:'#course/'+l.id});
  form.querySelector('#result .flow-btns').append(b);
 });
 form.querySelector('#result').scrollIntoView({block:'nearest'})
 };
 window.scrollTo(0,0)
 }
 if(review)test();else read()
}
window.renderCourse=(root,detail)=>{
 const selected=lessons.find(l=>l.id===detail||'review-'+l.id===detail);
 if(selected)return lesson(root,selected,detail.startsWith('review-'));
 const modules=[...new Set(lessons.map(l=>l.group))],data=get('lessons',{}),passed=lessons.filter(l=>data[l.id]?.passed),next=lessons.find(l=>!data[l.id]?.passed)||lessons[0];
 root.innerHTML=`<div class="panel learn-summary"><div><span class="eyebrow">Ваш маршрут</span><h2>${passed.length} из ${lessons.length} уроков</h2><p class="muted">Самостоятельная проверка · ${modules.length} модулей</p><progress value="${passed.length}" max="${lessons.length}"></progress></div>${navBtn(next,passed.length?'Продолжить':'К первому уроку')}</div>
 <div class="pathways" aria-label="Выберите направление">${['Механика','Дизель','КПП','Гидравлика'].map((v,i)=>'<button class="btn" data-track="'+i+'">'+v+'</button>').join('')}<button class="text-link" data-track="all">Все темы</button></div>
 <div class="filter-row"><input id="filter-l" type="search" aria-label="Поиск урока" placeholder="Тема или ключевое слово"><select id="select-g" aria-label="Выберите модуль"><option value="">Все модули</option>${modules.map(g=>'<option>'+esc(g)+'</option>').join('')}</select></div><div id="course-list"></div>`;
 const tracks=[['Безопасная работа','Математика механика','Инструмент и измерения','Детали и соединения','Механика · измерения и дефектовка'],['Дизельный двигатель','Дизель · поиск потерь'],['Детали и соединения','Трансмиссия и ходовая часть','КПП · передача момента'],['Гидравлика машин','Гидравлика на практике','Гидравлика · разбор измерений']];
 let track=null;
 function filter(){const text=root.querySelector('#filter-l').value.toLowerCase(),group=root.querySelector('#select-g').value;
 root.querySelector('#course-list').innerHTML=modules.map((g,i)=>{
 const sub=lessons.filter(l=>l.group===g&&(!track||track.includes(g))&&(!group||g===group)&&[l.title,l.simple,l.theory,l.en,g].join(' ').toLowerCase().includes(text));if(!sub.length)return '';
 return '<section class="panel course-group"><h2><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(g)+'</h2>'+sub.map(l=>'<button class="course-row" data-go="course" data-detail="'+l.id+'"><span class="course-index">'+(data[l.id]?.passed?icon('check',17):ids(l)+1)+'</span><span>'+esc(l.title)+'<small>'+esc(l.en)+'</small></span><small>'+esc(badge(l))+'</small>'+icon('next',16)+'</button>').join('')+'</section>'
 }).join('')||'<div class="panel">Подходящих уроков нет. Выберите все модули или измените запрос.</div>'}
 function selectTrack(i){
  track=tracks[i]||null;
  root.querySelectorAll('[data-track]').forEach(b=>b.classList.toggle('light',track&&b.dataset.track===i));
  root.querySelector('#select-g').value='';root.querySelector('#filter-l').value='';
  filter();
 }
 root.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>selectTrack(b.dataset.track));
 root.querySelector('#filter-l').oninput=filter;
 root.querySelector('#select-g').onchange=()=>{track=null;root.querySelectorAll('[data-track]').forEach(b=>b.classList.remove('light'));filter()};
 filter()
};
})();
