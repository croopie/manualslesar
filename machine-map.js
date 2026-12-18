(() => {
'use strict';
const {esc,icon,get,set,shuffle}=Lab;
const families=['Грузовики и полуприцепы','Земляные работы','Дорожные работы','Подъём и подача'];
const models=[
 ['tractor',0,'Седельный тягач','Tractor unit','Тянет полуприцеп. Часть его веса через седло передаётся на раму тягача.'],
 ['dump',0,'Самосвал','Dump truck','Везёт сыпучий груз. Гидроцилиндр наклоняет кузов для разгрузки.'],
 ['trailer',0,'Полуприцеп','Semi-trailer','Передней частью опирается на седло тягача, задней — на собственные оси.'],
 ['excavator',1,'Гусеничный экскаватор','Tracked excavator','Копает ковшом и поворачивает верхнюю часть, чтобы выгрузить грунт в стороне.'],
 ['loader',1,'Фронтальный погрузчик','Wheel loader','Подбирает материал передним ковшом, поднимает и высыпает его.'],
 ['dozer',1,'Бульдозер','Bulldozer','Толкает грунт широким передним отвалом. Тяга идёт через гусеницы.'],
 ['backhoe',1,'Экскаватор-погрузчик','Backhoe loader','Передний ковш грузит, заднее оборудование копает. Важно уточнить, с какой стороны возникла проблема.'],
 ['grader',2,'Автогрейдер','Motor grader','Придаёт поверхности нужный уклон отвалом между передними и задними колёсами.'],
 ['roller',2,'Грунтовый каток','Soil compactor','Уплотняет основание дороги весом и вибрацией вальца.'],
 ['paver',2,'Асфальтоукладчик','Asphalt paver','Принимает смесь, подаёт её назад и укладывает ровным слоем.'],
 ['miller',2,'Дорожная фреза','Cold planer','Срезает старое покрытие вращающимися резцами и отводит крошку на конвейер.'],
 ['recycler',2,'Ресайклер','Road reclaimer','Измельчает и перемешивает дорожный материал на месте. Может добавлять воду и вяжущее.'],
 ['crane',3,'Автокран','Mobile crane','Поднимает груз лебёдкой и меняет положение крюка с помощью стрелы и поворота платформы.'],
 ['mixer',3,'Автобетоносмеситель','Truck mixer','Перевозит бетонную смесь во вращающемся барабане и выгружает её через лоток.'],
 ['telehandler',3,'Телескопический погрузчик','Telehandler','Поднимает и выдвигает груз вперёд. Чем больше вылет, тем важнее сверить допустимую массу по диаграмме.']
].map(([id,family,name,en,job])=>({id,family,name,en,job}));
const systems=[...mapCommon,...mapMachines];
const forModel=m=>systems.filter(s=>s.models.includes(m.id));
const parts=s=>s.units.flatMap(u=>u.parts);
const ids=new Set(systems.flatMap(parts).map(p=>p.id));
const rootHref='#garage/map';
const tabs=[
 ['map','Карта узлов',rootHref],['truck','Тягач 6×4','#garage/truck'],
 ['wheels','Колёсные формулы','#garage/wheels'],['extra','Спецтехника','#garage/extra'],
 ['schemes','12 схем','#garage/diesel']
];
const exercises=['truck','wheels','extra'];
function valid(v){
 return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&
   [v.found,v.passed].every(a=>Array.isArray(a)&&a.length===new Set(a).size)&&
   v.found.every(id=>ids.has(id))&&v.passed.every(key=>exercises.includes(key));
}
function progress(){
 const p=get('orientation',null);
 return valid(p)?p:{found:[],passed:[]};
}
function record(key,id){
 const state=progress();
 if(!state[key].includes(id)){
   state[key].push(id);
   if(valid(state))set('orientation',state);
 }
}
function link(){
 const p=progress();
 return `<a class="pr-entry mm-entry" href="${rootHref}"><span class="pr-symbol">${icon('garage',23)}</span>
 <span><strong>Гараж · карта узлов</strong><small>${p.found.length||p.passed.length?
   'Узнано по признакам · '+p.found.length+' из '+ids.size+'  /  Проверки на схемах · '+p.passed.length+' из 3':
   'Что за деталь, где её искать и как она работает'}</small></span>${icon('next')}</a>`;
}
function href(m,s,u,p){
 return rootHref+'~'+m.id+(s?'~'+s.id+(u?'~'+s.units.indexOf(u)+(p?'~'+p.id:''):''):'');
}
function leaf(m,id){
 for(const s of forModel(m))for(const u of s.units){
   const p=u.parts.find(x=>x.id===id);
   if(p)return href(m,s,u,p);
 }
 return href(m);
}
const extra=m=>window.ExtraMachines?.machines.find(x=>x.id===m.id);
const picture=m=>`<span class="mm-illustration" aria-hidden="true">${garagePreview(m.id)||extra(m)?.art||''}</span>`;
function drawing(m,p){
 if(m.id==='tractor')return '#garage/truck'+(p&&TruckViews.partIds.includes(p.id)?'~'+p.id:'');
 return extra(m)?'#garage/extra~'+m.id:'#garage/'+m.id;
}
const note='Показаны типовые варианты. Перед работой сверьте схему, комплектацию и порядок безопасной остановки по модели и серийному номеру машины.';
function gallery(box){
 const state=progress();
 box.innerHTML=`<section class="mm-intro">
   <div><div class="eyebrow">Гараж · ${models.length} машин</div>
   <h1>Как устроена машина</h1>
   <p>Выберите машину, затем систему и узел. У каждой детали есть английское название, признаки неполадки и подсказка для проверки.</p>
   <div class="mm-actions"><a class="btn primary" href="${href(models[0])}">Начать с тягача ${icon('next',17)}</a><button class="btn" data-mm-search>${icon('search',17)} Найти деталь</button></div></div>
   <div class="mm-meter"><b>${state.found.length} <span>из ${ids.size}</span></b>Узнано по признакам<progress value="${state.found.length}" max="${ids.size}"></progress><small>Зачёты по схемам · ${state.passed.length} из 3</small></div>
   </section>
   ${families.map((name,i)=>`<h2 class="mm-group">${name}</h2><div class="mm-cards">
    ${models.filter(m=>m.family===i).map(m=>`<a class="mm-machine" href="${href(m)}">${picture(m)}<span><strong>${m.name}</strong><small lang="en">${m.en}</small></span>${icon('next',15)}</a>`).join('')}
   </div>`).join('')}
   <p class="mm-note">${note} Одинаковые детали разных машин засчитываются один раз.</p>`;
 box.querySelector('[data-mm-search]').onclick=()=>openWorkshopSearch('','map');
}
function crumbs(path){
 return '<nav class="mm-trail" aria-label="Путь к детали">'+path.map(([name,url],i)=>i===path.length-1?'<b aria-current="page">'+esc(name)+'</b>':
   `<a href="${url}">${esc(name)}</a>${icon('next',13)}`).join('')+'</nav>';
}
const option=(url,name,hint,done=false)=>`<a class="mm-option" href="${url}"><span><strong>${done?'<span class="mm-tick" aria-label="Узнано">✓ </span>':''}${esc(name)}</strong><small>${esc(hint)}</small></span>${icon('next',17)}</a>`;
function branch(box,[model,system,unit,part]){
 const m=models.find(x=>x.id===model);
 if(!m)return gallery(box);
 const list=forModel(m),s=list.find(x=>x.id===system);
 const u=s?.units.find((_,i)=>String(i)===unit),p=u?.parts.find(x=>x.id===part);
 const trail=[['Машины',rootHref],[m.name,href(m)]];
 if(s)trail.push([s.name,href(m,s)]);
 if(u)trail.push([u.name,href(m,s,u)]);
 if(p)trail.push([p.name,href(m,s,u,p)]);
 const state=progress();
 const schematic={diesel:'diesel',gearbox:'gearbox',hydraulics:'hydraulic'}[s?.id];
 const practice=`<button class="btn primary" data-mm-quiz>${icon('flag',16)} Узнать по признаку</button>`;
 const visual=`<a class="btn" href="${drawing(m,p)}">${m.id==='tractor'?'Тягач с трёх сторон':'Схема машины'} ${icon('next',16)}</a>`+
   (schematic?`<a class="btn" href="#garage/${schematic}">Схема системы</a>`:'');
 let main;
 if(p){
   main=`<section class="mm-leaf" data-mm-part="${p.id}">
      <div class="eyebrow">Деталь ${state.found.includes(p.id)?'· уже узнана по признаку':''}</div><h1>${esc(p.name)}</h1><div class="mm-en" lang="en">${esc(p.en)}</div>
      <div class="mm-facts"><div><h2>Где искать</h2><p>${esc(p.where)}</p></div><div><h2>Что делает</h2><p>${esc(p.purpose)}</p></div></div>
      <div class="mm-fault"><h2>Что можно заметить</h2><p>${esc(p.fault)}</p></div>
      <div class="mm-check"><h2>Как уточнить причину</h2><p>${esc(p.check)}</p></div>
      <div class="mm-actions">${practice}<button class="btn" data-mm-memo>${icon('bookmark',16)} Запомнить</button>${visual}</div>
    </section>`;
 }else{
   const options=u?u.parts.map(x=>option(href(m,s,u,x),x.name,x.en,state.found.includes(x.id))):
    s?s.units.map(x=>option(href(m,s,x),x.name,x.description)):
    list.map(x=>option(href(m,x),x.name,x.units.map(y=>y.name).join(' · ')));
   const group=u?'Выберите деталь':s?'Выберите узел':'Выберите систему';
   main=`<div class="mm-banner"><div><div class="eyebrow">${u?'Узел':s?'Система':'Машина'}</div><h1>${esc((u||s||m).name)}</h1>
     ${s?'':`<div class="mm-en" lang="en">${m.en}</div>`}
     ${!s||u?`<p>${esc(u?u.description:m.job)}</p>`:''}
     <div class="mm-actions">${visual}${practice}</div></div>
     <a href="${drawing(m,p)}" tabindex="-1" aria-hidden="true">${picture(m)}</a></div>
     <h2 class="mm-group">${group}</h2><div class="mm-options">${options.join('')}</div>`;
 }
 box.innerHTML=crumbs(trail)+main+`<p class="mm-note">${p?'Один признак ещё не доказывает поломку. При угрозе людям прекратите работу и сообщите мастеру. ':''}${note}</p>`;
 const save=box.querySelector('[data-mm-memo]');
 if(save)save.onclick=()=>Memo.open({question:m.name+' · '+p.name+' — где находится, что делает и как называется по-английски?',answer:p.en+'. '+p.where+' '+p.purpose,context:s.name+' · '+u.name,example:p.fault+' '+p.check,source:href(m,s,u,p)});
 box.querySelector('[data-mm-quiz]').onclick=()=>quiz(box,m,s,p);
}

// Recall the part from two clues, then choose the check that discriminates
// between causes. A revealed answer never earns credit on the same attempt.
function quiz(box,m,system,last){
 const all=forModel(m).flatMap(parts),local=system?parts(system):all;
 const done=progress().found;
 const available=local.filter(p=>p!==last);
 const pool=available.length?available:local;
 const target=shuffle(pool.filter(p=>!done.includes(p.id)))[0]||shuffle(pool)[0];
 const related=parts(forModel(m).find(s=>parts(s).includes(target)));
 const others=[...new Set([...shuffle(related),...shuffle(all)])].filter(p=>p!==target&&p.name!==target.name).slice(0,2);
 const top=crumbs([['Машины',rootHref],[m.name,href(m)],['Проверка',null]]);
 const state=box.closest('#root');
 const first=`<div class="mm-fault"><h2>Из заявки</h2><p>${esc(target.fault)}</p></div>`;
 function draw(body,buttons){
   box.innerHTML=top+`<section class="mm-leaf mm-quiz" tabindex="-1">${body}${buttons}</section>`;
   box.querySelector('.mm-quiz').focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 function answer(stage){
   const choices=shuffle([target,...others]);
   draw(`<div class="eyebrow">Проверка · ${stage+1} из 2</div><h1>${stage?'Что поможет отличить причины?':'О какой детали речь?'}</h1>${first}
     <p class="mm-clue">${stage?'<b>'+esc(target.name)+'</b> · '+esc(target.en):'<b>Где находится деталь</b> · '+esc(target.where)}</p>`,
     `<div class="mm-answers">${choices.map(p=>`<button class="mm-option" data-mm-answer="${p.id}">${stage?esc(p.check):`<span><strong>${esc(p.name)}</strong><small lang="en">${esc(p.en)}</small></span>`}${icon('next',16)}</button>`).join('')}</div>`);
   box.querySelectorAll('[data-mm-answer]').forEach((button,i)=>{
     button.onclick=()=>{
       if(!button.isConnected)return;
       if(!stage&&choices[i]===target)answer(1);
       else result(choices[i],stage);
     };
   });
 }
 function result(choice,stage){
   const ok=choice===target;
   if(ok){
     record('found',target.id);
     if(state)status(state);
   }
   draw(`<div class="eyebrow">${ok?'Зачтено · оба ответа верны':'Разбор · без зачёта'}</div>
     <h1>${esc(target.name)}</h1><div class="mm-en" lang="en">${esc(target.en)}</div>
     ${ok?'':`<p class="mm-clue"><b>${stage?'Выбранная проверка относится к другой детали':'Вы выбрали другую деталь'} · ${esc(choice.name)}</b><br>${esc(stage?choice.fault:choice.where)}</p>`}
     <p class="mm-clue">${esc(target.where)} ${esc(target.purpose)}</p>${first}
     <div class="mm-check"><h2>Как уточнить причину</h2><p>${esc(target.check)}</p></div>`,
     `<div class="mm-actions"><button data-mm-next class="btn primary">Ещё пример</button><a class="btn" href="${leaf(m,target.id)}">К детали</a><a href="${href(m,system)}">К списку</a></div>`);
   box.querySelector('[data-mm-next]').onclick=()=>quiz(box,m,system,target);
 }
 answer(0);
}
function status(root){
 const {passed}=progress();
 for(const el of root.querySelectorAll('[data-mm-tab]')){
   const done=passed.includes(el.dataset.mmTab);
   el.querySelector('.mm-tick').hidden=!done;
 }
}
function render(root,detail='map'){
 const [page,...path]=detail.split('~');
 const active=exercises.includes(page)||page==='map'?page:'schemes';
 root.innerHTML=`<nav class="mm-tabs" aria-label="Разделы гаража">${tabs.map(([id,name,url])=>
    `<a data-mm-tab="${id}" href="${url}" ${active===id?'aria-current="page"':''}>${name}<span class="mm-tick" aria-label="Зачтено" hidden> ✓</span></a>`).join('')}
    <a class="mm-pdf" href="machine-guide.pdf" download aria-label="Скачать карту узлов в PDF">${icon('download',16)} PDF</a></nav><div id="garage-view"></div>`;
 const box=root.querySelector('#garage-view');
 status(root);
 if(active==='schemes')return renderGarage(box,detail);
 if(active==='map')return branch(box,path);
 const api={
   detail:path[0]||'',
   pass(){record('passed',active);status(root)},
   link(id){
     if(active==='truck')return leaf(models[0],id);
     const m=models.find(x=>x.id===id);
     return m?href(m):rootHref;
   }
 };
 ({truck:window.TruckViews,wheels:window.WheelFormulas,extra:window.ExtraMachines})[active].render(box,api);
}
window.Orientation={render,models,systems,valid,link};
})();
