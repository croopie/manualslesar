(() => {
'use strict';
// Session-only practice. Journal details never become part of the English score.
const {modal,esc,shuffle}=Lab;
const fallback={title:'У машины есть неисправность.',en:'There is a problem with the machine.'};
const links=[
  ['Я сообщил мастеру, когда загорелась лампа.','I told the supervisor ___ the light came on.','when','because','so',
   'When отвечает на вопрос «когда?». Совпадение по времени не доказывает причину.'],
  ['Я остановился, потому что увидел утечку.','I stopped ___ I saw a leak.','because','so','but',
   'Because вводит причину решения остановиться. Причина самой утечки пока не установлена.'],
  ['Я увидел утечку, поэтому остановился.','I saw a leak, ___ I stopped.','so','because','when',
   'So вводит результат. Сначала сообщаем факт, затем говорим, что сделали.'],
  ['Я проверил шланг, но причину пока не знаю.','I checked the hose, ___ I do not know the cause yet.','but','so','because',
   'But выражает противопоставление. Проверка уже была, а причина пока неизвестна.']
];
const statusText={
 open:['В работе','The case is still open.','Случай пока в работе.'],
 check:['Проверить','We still need to check the result.','Нам ещё нужно проверить результат.'],
 done:['Решено','The case is closed.','Случай закрыт.']
};
const button=(action,label,cls='',data='')=>'<button type="button" class="btn '+cls+'" data-se="'+action+'" '+data+'>'+esc(label)+'</button>';
const english=s=>'<span lang="en">'+esc(s)+'</span>';
const clip=(v,n=140)=>{const s=String(v||'').trim();return esc(s.length>n?s.slice(0,n)+'…':s)};
// A document value is always supplied by the learner. No machine tolerances are built in.
const measures={
 lift:['Время подъёма','The lift time','s'],
 cycle:['Время цикла','The cycle time','s min'],
 pressure:['Давление','The pressure','bar kPa MPa psi'],
 flow:['Расход','The flow rate','L/min'],
 oil:['Температура масла','The oil temperature','°C'],
 coolant:['Температура ОЖ','The coolant temperature','°C'],
 engine:['Обороты двигателя','The engine speed','rpm'],
 voltage:['Напряжение','The voltage','V'],
 loss:['Падение напряжения','The voltage drop','V mV'],
 current:['Сила тока','The current','A mA'],
 gap:['Зазор','The clearance','mm'],
 diameter:['Диаметр','The diameter','mm'],
 torque:['Крутящий момент','The torque','N·m']
};
const units={
 s:['с','seconds','second'],min:['мин','minutes','minute'],bar:['бар','bar'],kPa:['кПа','kilopascals','kilopascal'],
 MPa:['МПа','megapascals','megapascal'],psi:['psi','psi'],'L/min':['л/мин','litres per minute','litre per minute'],
 '°C':['°C','degrees Celsius','degree Celsius'],rpm:['об/мин','rpm'],V:['В','volts','volt'],
 mV:['мВ','millivolts','millivolt'],A:['А','amps','amp'],mA:['мА','milliamps','milliamp'],
 mm:['мм','millimetres','millimetre'],'N·m':['Н·м','newton metres','newton metre']
};
const conditions={
 none:['Не добавлять',''],hot:['На горячем масле','when the oil was hot'],cold:['На холодном двигателе','when the engine was cold'],
 warm:['На прогретом двигателе','when the engine was warm'],idle:['На холостом ходу','when the engine was idling'],
 load:['Под нагрузкой','when the machine was under load']
};
const references={
 none:['Нет данных из документа','',''],target:['Одно значение','the manual says',''],
 range:['Диапазон','the manual gives a range of',''],min:['Не менее','the manual specifies at least','не менее '],
 max:['Не более','the manual specifies no more than','не более ']
};
const decimal=s=>String(s??'').trim().replace(/−/g,'-').replace(',','.');
const numeric=s=>/^-?\d{1,8}(?:\.\d{1,6})?$/.test(decimal(s));
const unitName=(u,n)=>Math.abs(Number(n))===1&&units[u][2]?units[u][2]:units[u][1];
const localized=value=>value.replace('.',',');
const labelledOptions=(all,key)=>Object.entries(all).map(([k,v])=>'<option value="'+esc(k)+'"'+(key===k?' selected':'')+'>'+esc(Array.isArray(v)?v[0]:v)+'</option>').join('');
const digits='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function pronounce(value){
  const [main,fraction]=value.replace(/^-/,'').split('.');
  function whole(n){
    if(n<20)return digits[n];
    if(n<100)return tens[Math.floor(n/10)]+(n%10?'-'+digits[n%10]:'');
    const [f,name]=n>=1000000?[1000000,'million']:n>=1000?[1000,'thousand']:[100,'hundred'];
    return whole(Math.floor(n/f))+' '+name+(n%f?' '+whole(n%f):'');
  }
  return (value.startsWith('-')?'minus ':'')+whole(Number(main))+(fraction?' point '+[...fraction].map(x=>digits[x]).join(' '):'');
}
function measurement(m){
  const a=decimal(m.actual),b=decimal(m.low),d=decimal(m.high);
  const hasRef=m.kind!=='none',range=m.kind==='range',used=[a,...(hasRef?[b]:[]),...(range?[d]:[])];
  if(!used.every(numeric))return {error:'Заполните все нужные числа. Подойдут 12,5 или 12.5. Единицу выберите отдельно.'};
  if(!['pressure','oil','coolant','voltage','current','torque'].includes(m.name)&&used.some(x=>+x<0))
    return {error:'Для этого измерения укажите неотрицательное значение.'};
  if(range&&+b>=+d)return {error:'Нижняя граница должна быть меньше верхней. Для одного числа выберите «Одно значение».'};
  const [ruName,enName]=measures[m.name],ruUnit=units[m.unit][0],u=unitName(m.unit,a);
  const [ruCond,cond]=conditions[m.context],withCond=m.context!=='none';
  const [,prefix,ruPrefix]=references[m.kind];
  const contrasting=hasRef&&(m.kind==='range'?+a<+b||+a>+d:m.kind==='min'?+a<+b:m.kind==='max'?+a>+b:+a!==+b);
  const join=contrasting?'but':'and';
  const actual=enName+' was '+a+' '+u+(withCond?' '+cond:'');
  const ref=prefix+' '+b+(range?' to '+d:'')+' '+unitName(m.unit,range?d:b);
  const en=actual+(hasRef?', '+join+' '+ref:'')+'.';
  const ru=ruName+(withCond?' ('+ruCond.toLowerCase()+')':'')+' — '+localized(a)+' '+ruUnit+
    (hasRef?(contrasting?', а':', и')+' в руководстве — '+ruPrefix+localized(b)+(range?'–'+localized(d):'')+' '+ruUnit:'')+'.';
  return {en,ru,used,withCond,hasRef,range,join,unit:m.unit,actual:a,model:m.name,context:m.context,kind:m.kind};
}
function open(c){
 const entries=window.fieldGuide||[];
 const lookup=q=>q.trim()?findTerms.symptoms(entries,q):entries;
 const suggestions=lookup(c.symptom||'').slice(0,4);
 const [status,englishStatus,ruStatus]=statusText[c.status]||statusText.open;
 const log=[['conditions','Условия'],['checks','Проверки'],['cause','Версия или причина'],['action','Действия'],['result','Результат']]
   .filter(([k])=>c[k]?.trim()).map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(c[k])+'</dd>').join('');
 const body=modal('Передача смены на английском',`
   <section class="se-shift">
     <div class="se-log"><small>${esc(c.date)} · ${esc(status)}</small>
       <strong>${clip(c.machine,90)}</strong><p>${clip(c.symptom,220)}</p>
       <details><summary>Свериться с журналом</summary><dl><dt>Жалоба</dt><dd>${esc(c.symptom)}</dd>${log}</dl></details>
     </div>
     <div class="se-steps" aria-label="Шаги упражнения"></div>
     <section id="se-stage"></section>
     <p class="fine muted">Тренировка остаётся в этом окне. После закрытия черновик исчезнет. В журнал и статистику ничего не записывается.</p>
   </section>`);
 const $=s=>body.querySelector(s),stage=$('#se-stage');
 const steps=['Тема','Фраза A1','Связки A2','Замеры','Мой отчёт'];
 const mine={name:'lift',unit:'s',context:'none',kind:'none',actual:'',low:'',high:''};
 const demo={name:'lift',unit:'s',context:'hot',kind:'target',actual:'12,5',low:'8',high:''};
 let draft=mine,attached=null,practice=null;
 let index=0,selected=null,words=[],order=[],bank=[],attempt='',lastSearch='',quiz=[],revealed=false;
 function render(step,move=true){
   index=step;
   $('.se-steps').innerHTML=steps.map((label,i)=>button('step',(i+1)+'. '+label,i===step?'primary':'','data-step="'+i+'" '+(i&&!selected?'disabled':'')+(i===step?' aria-current="step"':''))).join('');
   [pick,assemble,grammar,measureView,report][step]();
   if(move){
     const d=body.closest('dialog');
     if(d)d.scrollTop=0;
     const heading=stage.querySelector('h3');
     heading.tabIndex=-1;
     heading.focus({preventScroll:true});
   }
 }
 function pick(){
   stage.innerHTML=`<h3>Какую жалобу передать мастеру?</h3>
     <p>Выберите похожую фразу. Уточните, подходит ли она к записи. Поиск не устанавливает причину.</p>
     <label class="jr-input">Найти другую тему<input id="se-search" type="search" autocomplete="off" placeholder="Например, течь, сцепление или oil" value="${esc(lastSearch)}"></label>
     <div class="se-results"></div>
     <div class="flow-btns">${button('own','Своя жалоба','light')}${selected?button('continue','Продолжить','primary'):''}</div>
     <p class="fine muted">Вариант «Своя жалоба» даст нейтральную фразу для разминки. В конце сформулируйте свой случай самостоятельно.</p>`;
   const list=$('.se-results');
   function refresh(){
     const matches=lastSearch.trim()?lookup(lastSearch):suggestions;
     const hits=matches.slice(0,8);
     list.innerHTML=hits.map(g=>'<button type="button" data-se="pick" data-id="'+esc(g.id)+'"><span>'+esc(g.group)+'</span>'+esc(g.title)+'</button>').join('')||
       '<p class="muted">Подходящей подсказки нет. Попробуйте одно слово или выберите свою жалобу.</p>';
     if(matches.length>hits.length)list.insertAdjacentHTML('beforeend','<p class="fine muted">Первые '+hits.length+' из '+matches.length+'. Уточните запрос.</p>');
   }
   $('#se-search').oninput=e=>{lastSearch=e.target.value;refresh()};
   refresh();
 }
 function choose(g){
   if(!g)return;
   if(g!==selected){
     if(selected){attached=null;practice=null;draft=mine;}
     selected=g;
     words=g.en.replace(/[.!?]+$/,'').trim().split(/\s+/);
     resetWords();
     revealed=false;
   }
   render(1);
 }
 function resetWords(){
   order=[];bank=shuffle(words.map((_,i)=>i));
   if(bank.map(i=>words[i]).join(' ')===words.join(' '))bank.push(bank.shift());
 }
 function assemble(){
   stage.innerHTML=`<h3>Соберите фразу для мастера</h3>
     <p>${selected===fallback?'Разминка. ':''}<b>${esc(selected.title)}</b></p>
     <p class="fine muted">Нажимайте слова по порядку. Повторное нажатие в верхней строке вернёт слово вниз.</p>
     <div class="se-chips se-answer" lang="en" aria-label="Ваша фраза"></div>
     <div class="se-chips se-words" lang="en"></div>
     <div class="flow-btns">${button('check','Сверить','primary')}${button('clear','Заново')}${button('show','Образец')}</div>
     <div id="se-result" role="status"></div>
     <div class="flow-btns">${button('grammar','К временам и союзам →','light')}</div>`;
   drawWords();
 }
 function drawWords(){
   $('.se-answer').innerHTML=order.map(i=>button('return',words[i],'light','data-i="'+i+'"')).join('')||'<span class="muted" lang="ru">Здесь появится фраза</span>';
   $('.se-words').innerHTML=bank.map(i=>button('word',words[i],'','data-i="'+i+'" '+(order.includes(i)?'disabled':''))).join('');
   $('#se-result').replaceChildren();
 }
 function check(show){
   const box=$('#se-result');
   if(!show&&order.length!==words.length){
     box.textContent='Осталось разместить слов — '+(words.length-order.length)+'.';
     return;
   }
   const correct=order.map(i=>words[i]).join(' ')===words.join(' ');
   const msg=show?'Один из вариантов':correct?'Совпадает с образцом':'Порядок отличается. Сравните, кто действует и что происходит.';
   box.innerHTML='<div class="learn-box '+(!show&&correct?'good':'')+'"><strong>'+msg+'</strong><p>'+english(selected.en)+'</p></div>';
 }
 function freshQuiz(){
   const current=c.status==='done'?
     ['Сейчас этот случай закрыт.','This case ___ now closed.','is','was','are','Сейчас описываем статус одного случая. Для this case в настоящем времени нужно is.']:
     ['Случай всё ещё в работе.','The case ___ still open.','is','are','be','Один случай можно заменить словом it. Для it нужна форма is.'];
   const logged=c.checks?.trim()?
     ['Я записал проверки.','I ___ the checks.','recorded','am recording','record','Проверки уже записаны. Здесь действие в прошлом. Record становится recorded.']:
     ['Я записал жалобу.','I ___ the complaint.','recorded','record','am recording','Запись уже сделана. Для завершённого действия нужно прошедшее время Past Simple.'];
   quiz=[logged,current,shuffle(links)[0]].map(row=>({row,choices:shuffle(row.slice(2,5)),answer:null}));
 }
 function grammar(){
   if(!quiz.length)freshQuiz();
   stage.innerHTML='<h3>Когда произошло событие и как его объяснить?</h3><p class="fine muted">Первые две фразы опираются на запись. Последняя — отдельный пример на выбор союза. Передайте смысл русского предложения.</p>'+
     quiz.map(({row,choices},i)=>'<section class="se-task" data-task="'+i+'"><p>'+esc(row[0])+'</p><p class="se-gap">'+english(row[1])+'</p>'+
      '<div class="flow-btns" lang="en">'+choices.map((word,k)=>button('gap',word,'','data-task-id="'+i+'" data-choice="'+k+'"')).join('')+
      '</div><div role="status"></div></section>').join('')+
     '<div class="flow-btns">'+button('measure','Передать замеры →','primary')+button('report','Отчёт без тренировки чисел')+button('repeat','Ещё раз')+'</div>';
   quiz.forEach((_,i)=>mark(i));
 }
 function mark(i){
   const {answer,row,choices}=quiz[i];
   if(answer===null)return;
   const correct=choices[answer]===row[2],box=$('[data-task="'+i+'"]');
   box.querySelectorAll('button').forEach((b,k)=>{
     b.setAttribute('aria-pressed',String(k===answer));
     b.classList.toggle('se-bad',!correct&&k===answer);
     b.classList.toggle('se-good',correct&&k===answer);
   });
   box.querySelector('.se-gap').innerHTML=english(correct?row[1].replace('___',row[2]):row[1]);
   box.querySelector('[role="status"]').textContent=(correct?'Верно. ':'Сверьте смысл и попробуйте ещё раз. ')+row[5];
 }
 function measureView(){
   const sample=draft===demo;
   const input=(name,label)=>'<label class="jr-input">'+label+'<input data-m="'+name+'" id="se-'+name+'" maxlength="18" inputmode="decimal" autocomplete="off" value="'+esc(draft[name])+'"></label>';
   const select=(name,label,items)=>'<label class="jr-input">'+label+'<select data-m="'+name+'" id="se-'+name+'">'+labelledOptions(items,draft[name])+'</select></label>';
   const available=Object.fromEntries(measures[draft.name][2].split(' ').map(k=>[k,units[k][0]+' · '+units[k][1]]));
   const context=[['conditions','Условия'],['checks','Проверили'],['result','Результат']].filter(([k])=>c[k]?.trim());
   stage.innerHTML=`<h3>Передайте мастеру конкретный замер</h3>
     <div class="flow-btns" role="group" aria-label="Источник показаний">
       ${button('own-values','Мои данные',sample?'':'primary','aria-pressed="'+!sample+'"')}
       ${button('demo-values','Учебный пример',sample?'primary':'','aria-pressed="'+sample+'"')}
     </div>
     ${sample?'<p class="se-demo"><b>Учебный пример про стрелу.</b> Числа вымышлены и не попадут в отчёт вашей смены.</p>':
       '<div class="se-log"><b>Из вашей записи</b>'+
       (context.length?context.map(([k,t])=>'<p>'+t+' · '+clip(c[k],260)+'</p>').join(''):'<p>Показаний в полях проверки нет. Используйте только известные вам данные или выберите учебный пример.</p>')+'</div>'}
     <p class="fine muted">Перенесите один замер вручную. Сравнивайте числа в одинаковых единицах и условиях. Смена параметра или единицы очистит числа. Если документа нет, оставьте только факт.</p>
     <section class="se-fields">
       ${select('name','Что измерили',measures)}
       ${select('context','При каких условиях',conditions)}
       ${input('actual','Фактическое значение')}
       ${select('unit','Единица для всех чисел',available)}
       ${select('kind','Что указано в руководстве',references)}
       ${draft.kind!=='none'?input('low',draft.kind==='range'?'Нижняя граница':'Значение из документа'):''}
       ${draft.kind==='range'?input('high','Верхняя граница'):''}
     </section>
     <div class="flow-btns">${button('train-values','Потренироваться','primary')}
       ${sample?'':button('apply-values','Сразу в образец отчёта','light')}
     </div>
     <div id="se-errors" role="alert"></div>
     <div id="se-trial"></div>
     <div class="flow-btns">${button('report',attached?'К моему отчёту с замером':'К отчёту без замера')}</div>`;
   function change(e){
     const input=e.target,key=input.dataset.m;
     draft[key]=input.value;
     if(key==='name')draft.unit=measures[draft.name][2].split(' ')[0];
     if(key==='name'||key==='unit')draft.actual=draft.low=draft.high='';
     if(key==='kind')draft.low=draft.high='';
     practice=null;
     if(!sample){attached=null;revealed=false;}
     if(key==='name'||key==='kind'||key==='unit'){
       measureView();
       $('#se-'+key).focus({preventScroll:true});
     }else{
       $('#se-errors').textContent='';
       $('#se-trial').replaceChildren();
       if(!attached)stage.querySelector('[data-se="report"]').textContent='К отчёту без замера';
     }
   }
   stage.querySelectorAll('[data-m]').forEach(el=>{
     if(el.tagName==='SELECT')el.onchange=change;
     else el.oninput=change;
   });
   if(practice)trialView();
 }
 function verifyMeasurement(apply=false){
   if(apply&&draft!==mine)return;
   const result=measurement(draft);
   $('#se-errors').textContent=result.error||'';
   if(result.error)return;
   if(apply){
     attached=result;
     revealed=false;
     render(4);
   }else{
     practice=result;
     trialView();
     $('#se-trial').scrollIntoView({block:'start'});
   }
 }
 function trialView(){
   const r=practice;
   const gap=(key,label,options)=>'<select data-gap="'+key+'" aria-label="'+label+'"><option value="">…</option>'+
     shuffle(options).map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>';
   const blank=(i,label)=>'<input class="se-number" data-number="'+i+'" inputmode="decimal" autocomplete="off" maxlength="18" placeholder="?" aria-label="'+label+'">';
   const unitChoices=Object.keys(units).filter(u=>u!==r.unit);
   const choices=[r.unit,...shuffle(unitChoices).slice(0,3)].map(u=>unitName(u,r.actual));
   const condition=conditions[r.context][1].replace(/^when /,'');
   $('#se-trial').innerHTML=`<section class="se-practice">
     <span class="eyebrow">${draft===demo?'Учебный пример':'Ваши данные'} · A1 → A2</span>
     <h4>Заполните пропуски на английском</h4>
     <p>${esc(r.ru)}</p>
     <p class="se-gaps" lang="en">${esc(measures[r.model][1])} ${gap('tense','Время замера',['is','was','were'])}
       ${blank(0,'Измеренное значение')} ${gap('unit','Единица измерения',choices)}${r.withCond?' '+gap('time','Условия замера',['when','because','so'])+' '+esc(condition):''}${r.hasRef?', '+
       gap('join','Сопоставление факта и документа',['and','but','because'])+' '+esc(references[r.kind][1])+' '+
       blank(1,r.range?'Нижнее значение из руководства':'Число в руководстве')+
       (r.range?' to '+blank(2,'Верхнее значение из руководства'):'')+' '+esc(unitName(r.unit,r.used.at(-1))):''}.</p>
     <p class="fine muted">Замер уже сделан. Дробь можно ввести через запятую или точку.</p>
     <details class="se-aid"><summary>Как выбрать время и союз?</summary>
       <p>Для одного показателя в прошлом используйте was. Условие замера передайте через when. Если число отличается от заданного или выходит за границы, подчеркните различие через but. В остальных случаях соедините факты через and.</p>
     </details>
     <div class="flow-btns">${button('check-values','Проверить фразу','primary')}${button('show-values','Показать образец')}</div>
     <div id="se-verdict" role="status"></div>
     ${draft===demo?button('own-values','Теперь на своих данных','light'):button('apply-values','Включить замер в образец отчёта','light')}
   </section>`;
   $('#se-trial').oninput=e=>{
     e.target.removeAttribute('aria-invalid');
     $('#se-verdict').replaceChildren();
   };
 }
 function checkMeasurement(show){
   const r=practice,errors=[];
   const reason=(field,ok,msg)=>{
     if(show||ok){field.removeAttribute('aria-invalid');return;}
     field.setAttribute('aria-invalid','true');
     errors.push(msg);
   };
   r.used.forEach((num,i)=>{
     const field=$('[data-number="'+i+'"]');
     reason(field,numeric(field.value)&&Number(decimal(field.value))===Number(num),
       ['Сверьте замер и положение десятичной точки.',r.range?'Сверьте нижнюю границу.':'Проверьте значение из руководства.','Сверьте верхнюю границу.'][i]);
   });
   const gaps={
     tense:['was','Замер уже сделан. Для одного показателя в прошедшем времени нужно was.'],
     unit:[unitName(r.unit,r.actual),'Единица рядом с фактическим значением должна совпасть с исходной.'],
     time:['when','Условие замера описывает ситуацию во времени. Оно не доказывает причину.'],
     join:[r.join,r.join==='but'?'Покажите различие с помощью but.':'Для перечисления без противопоставления выберите and.']
   };
   stage.querySelectorAll('[data-gap]').forEach(field=>{
     const [value,msg]=gaps[field.dataset.gap];
     reason(field,field.value===value,msg);
   });
   const spoken=r.used.map(n=>pronounce(n)+' '+unitName(r.unit,n)).join(' · ');
   $('#se-verdict').innerHTML=errors.length?'<div class="learn-box retry"><b>Что поправить</b>'+errors.map(v=>'<p>'+v+'</p>').join('')+'</div>':
     '<div class="learn-box '+(show?'':'good')+'"><b>'+(show?'Образец':'Фраза и числа совпадают с заданием')+'</b><p>'+english(r.en)+'</p><p class="fine">Произнесите вслух</p>'+english(spoken)+
     '<p class="fine muted">Это сверка введённых данных. По одному числу нельзя подтвердить причину сбоя или допуск машины к работе.</p></div>';
 }
 function model(){
   // The date belongs to the journal entry. Do not infer when the failure happened.
   const date=new Date(c.date+'T00:00:00Z');
   const day=Number.isFinite(date.valueOf())?' on '+date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
   const lines=[
     ['I logged this complaint'+day+'.','Я записал эту жалобу'+(day?' '+c.date:'')+'.'],
     [selected.en,selected.title]
   ];
   if(attached){
     lines.push([attached.en,attached.ru]);
   }else if(c.checks?.trim()){
     const hasResult=!!c.result?.trim();
     lines.push(hasResult?['I recorded the checks and the result.','Я записал проверки и результат.']:
        ['I listed the checks, but the result is not in the log yet.','Я перечислил проверки, но результата в журнале пока нет.']);
   }else if(c.status!=='done'){
     lines.push(['There are no checks in the log yet.','В журнале пока нет записей о проверках.']);
   }
   lines.push([englishStatus,ruStatus]);
   return lines;
 }
 function report(){
   const hints=[
     ['Что случилось и когда?',c.symptom,'The machine … / I noticed …'],
     ['При каких условиях?',c.conditions,'It happened when …'],
     ['Что проверили?',c.checks,'I checked … / We still need to check …'],
     ['Что известно о причине?',c.cause,'We found … / I am not sure yet.'],
     ['Что сделали и каков результат?',[c.action,c.result].filter(Boolean).join(' · '),'We …, but … / We …, so …']
   ];
   stage.innerHTML=`<h3>Передайте смену своими словами</h3>
     <p>Напишите или произнесите 3–5 фраз. Назовите машину, жалобу, проверку и статус. Не придумывайте причину, если её не подтвердили.</p>
     <div class="se-log">${attached?'<b>Ваш замер</b><p>'+esc(attached.ru)+'</p>':'<p>К образцу можно добавить свой замер. Учебные числа сюда не переносятся.</p>'}
       <div class="flow-btns">${button('own-values',attached?'Изменить замер':'Добавить замер','light')}${attached?button('remove-values','Убрать из образца'):''}</div></div>
     <details class="se-aid"><summary>Подсказки по вашей записи</summary>
     ${hints.map(([title,example,hint])=>'<div><b>'+title+'</b><p>'+clip(example||'В записи нет данных.')+'</p>'+english(hint)+'</div>').join('')}
     </details>
     <label class="jr-input">Мой отчёт на английском<textarea id="se-draft" lang="en" autocomplete="off" spellcheck="false" rows="5" maxlength="1800" placeholder="Write a short report here…">${esc(attempt)}</textarea></label>
     <p class="fine muted">Сравните смысл самостоятельно. Тренажёр не выставляет баллы за свободный текст или устную речь.</p>
     <div class="flow-btns">${button('model',revealed?'Скрыть образец':'Сравнить с образцом','primary')}${button('grammar','К упражнениям')}</div>
     <section id="se-model" ${revealed?'':'hidden'}>
        <div class="learn-box"><strong>Один из вариантов</strong>
        ${model().map(([en,ru])=>'<div class="se-line">'+english(en)+'<small>'+esc(ru)+'</small></div>').join('')}
        </div>
        <p class="fine muted">Дата относится к записи. Вторая фраза описывает жалобу на момент обращения. ${selected===fallback?'Замените общую фразу собственным описанием. ':''}${attached?'Сверьте числа с оригиналом и дополните отчёт своими действиями.':'Добавьте фактические замеры и действия.'} Закрытие записи само по себе не даёт допуска к работе.</p>
        <fieldset><legend>Самопроверка</legend>
          ${['Я отделил наблюдения от предположений.','Я назвал проверку в прошедшем времени или объяснил, что ещё нужно проверить.','Я связал события словами when, because, but или so и указал статус.'].map(s=>'<label><input type="checkbox"> '+s+'</label>').join('')}
        </fieldset>
        ${window.Memo?.open?'<p class="fine muted">В карточку попадёт только учебная фраза без данных журнала и черновика. Сохранение — в следующем окне.</p>'+button('memo','В карточки · учебная фраза','light'):''}
     </section>`;
   $('#se-draft').oninput=e=>{attempt=e.target.value};
 }
 body.addEventListener('click',event=>{
   const b=event.target.closest('[data-se]');
   if(!b||b.disabled)return;
   const d=b.dataset,n=+d.i;
   switch(d.se){
     case 'pick':choose(entries.find(g=>g.id===d.id));break;
     case 'own':choose(fallback);break;
     case 'continue':render(1);break;
     case 'step':render(+d.step);break;
     case 'word':if(!order.includes(n))order.push(n);drawWords();break;
     case 'return':order=order.filter(i=>i!==n);drawWords();break;
     case 'clear':resetWords();drawWords();break;
     case 'check':check(false);break;
     case 'show':check(true);break;
     case 'grammar':render(2);break;
     case 'repeat':freshQuiz();render(2);break;
     case 'gap':quiz[+d.taskId].answer=+d.choice;mark(+d.taskId);break;
     case 'measure':render(3);break;
     case 'own-values':case 'demo-values':
       draft=d.se==='demo-values'?demo:mine;practice=null;render(3);break;
     case 'train-values':verifyMeasurement();break;
     case 'apply-values':verifyMeasurement(true);break;
     case 'check-values':case 'show-values':checkMeasurement(d.se==='show-values');break;
     case 'remove-values':attached=null;revealed=false;render(4);break;
     case 'report':render(4);break;
     case 'model':
       revealed=!revealed;
       $('#se-model').hidden=!revealed;
       b.textContent=revealed?'Скрыть образец':'Сравнить с образцом';
       if(revealed)$('#se-model').scrollIntoView({block:'nearest'});
       break;
     case 'memo':
       window.Memo.open({
         context:'Английский · передача смены',
         question:'Как передать жалобу по-английски? '+selected.title,
         answer:selected.en,
         source:selected===fallback?'#english/reports':'#guide/'+selected.id
       });
       break;
   }
 });
 render(0,false);
 $('#se-search').focus({preventScroll:true});
 return body;
}
window.ShiftEnglish={open};
})();
