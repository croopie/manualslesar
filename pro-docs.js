(() => {
'use strict';
const {esc,shuffle,icon}=Lab;
const dan='Danfoss · M25 Series 40 · 520L0813, Rev CA, 2015';
const army='J.I. Case MW24C · TM 5-3805-262-34';
const page=n=>'https://assets.danfoss.com/documents/latest/50246/AX152886482250en-000301.pdf#page='+n;
const tm=n=>'https://constructionloader.tpub.com/TM-5-3805-262-34/css/TM-5-3805-262-34_'+n+'.htm';
const valve='https://www.hydraforce.com/globalassets/2.-products/product-pdf-files/sv10-47c_25sep2024_16-38.pdf#page=1';
const choose=(q,choices,hint,why)=>({q,choices,hint,why});
const enter=(q,key,unit,hint,why)=>({q,key,unit,hint,why});
const trace=(q,path,ports,hint,why)=>({q,path,ports,hint,why});
const tasks=[
 {
  id:'plate',title:'Как прочитать табличку насоса?',
  brief:'Со склада просят уточнить исполнение и дату выпуска насоса M25. Перед тобой поля из примера в каталоге Danfoss.',
  source:dan,links:[['Стр. 4 · Nameplate',page(4)]],
  rows:[['Поле','Что указано'],['Model Code','MPV-025-C-B-A-A-R-A-N…'],['Model No.','M25-2001'],['Serial No.','A-13-20-23456']],
  guide:'Model Code определяет исполнение. Здесь показано только начало кода. В серийном номере после буквы идут две цифры года, затем две цифры недели и порядковый номер.',
  rounds:[
   choose('Какое поле целиком переписать с насоса, чтобы определить исполнение при заказе запчастей?',['Model Code','Serial No.','Model No.'],'Нужен подробный код комплектации.','Model Code описывает исполнение. Для подбора по дате нужен также серийный номер.'),
   enter('В каком году изготовлен образец? Впиши четыре цифры.','2013','год','Ищи первую пару цифр после A. В примере речь о XXI веке.','В примере Danfoss код 13 означает 2013 год. Число 2001 относится к обозначению модели.'),
   enter('На какой неделе года собран образец?','20','неделя','Смотри вторую пару цифр после буквы.','В записи A-13-20-23456 именно 20 обозначает календарную неделю.')
  ],result:'Нашёл код исполнения и прочитал год и неделю выпуска по серийному номеру.'
 },
 {
  id:'screw',title:'Какой винт скрывается за N10?',
  brief:'В каталоге насоса две строки N10. Научись выбирать номер детали с учётом даты выпуска.',
  source:dan,links:[['Стр. 5 · Date code',page(5)],['Стр. 9 · Common parts',page(9)]],
  rows:[['Item','Begin – End','Part No.','Qty.'],['N10','92-07 – 97-40','516517','8'],['N10','97-41 – …','001909','8']],
  guide:'Item — позиция на рисунке. Begin и End задают год и неделю выпуска включительно. Многоточие означает, что конец в таблице не указан. Part No. — основной артикул, Qty. — количество на насос.',
  rounds:[
   enter('Учебная заявка на насос с кодом даты 97-40. Какой основной артикул у винта N10?','516517','артикул','Последняя неделя интервала ещё входит в него.','Неделя 40 входит в старый интервал. Позиция N10 у двух исполнений одна и та же.'),
   enter('Теперь на табличке 97-41. Впиши артикул из шести цифр.','001909','артикул','Новая строка начинается на неделе 41. Сохрани оба нуля в начале.','001909 — строка с началом 97-41. Нули являются частью артикула.'),
   enter('Сколько таких винтов N10 указано на один насос?','8','шт.','Прочти столбец Qty. у выбранной строки.','В обеих строках стоит 8. На одном насосе применима одна строка, складывать их нельзя.')
  ],result:'Различил позицию на схеме, артикул детали и количество по каталогу M25.'
 },
 {
  id:'neutral-test',title:'В какую ветку диагностики идти?',
  brief:'У погрузчика медленно работают все гидроцилиндры. Найди строку с тем же симптомом и прочитай условие перехода.',
  source:army,links:[['Стр. 2-123 · § 2-16, п. 1–3',tm(147)]],
  rows:[['Неисправность','Первый параметр'],['1 · Только наклон ковша','Настройка клапанов защиты контура'],['2 · Только челюсти ковша','Настройка клапанов защиты контура'],['3 · Все цилиндры','Давление распределителя в нейтрали']],
  guide:'В пункте 3 условие not less than 500 psi ведёт к шагу 2. Условие less than 500 psi ведёт к шагу 4. Это развилка для данной машины, а не общая норма давления. Psi — единица давления.',
  rounds:[
   choose('Какая строка нужна для этой жалобы?',['3 · All cylinder assemblies','1 · Bucket tilt','2 · Bucket clamshell'],'Сравни, сколько функций пострадало.','Изменилось несколько движений. Строки 1 и 2 относятся к отдельным функциям ковша.'),
   enter('Какое давление разделяет два перехода в пункте 3?','500','psi','В двух английских условиях стоит одно и то же число.','При сравнении с порогом важно, куда попадает само число 500.'),
   choose('В учебном протоколе получено ровно 500 psi в нейтрали. Какой шаг читать дальше?',['Шаг 2','Шаг 4','Перейти в строку 1'],'Not less than означает «не меньше». Равенство тоже подходит.','500 не меньше 500. Для шага 4 показание должно быть строго ниже порога.')
  ],result:'Выбрал строку по жалобе и правильно учёл равенство на границе условия.'
 },
 {
  id:'gearbox-flow',title:'Отчёт о расходе масла из КПП',
  brief:'Сверь учебный протокол с условиями одного пункта руководства. Работаем с готовыми записями специалиста.',
  source:army,links:[['Стр. 3-323 · Oil flow out of transmission check, лист 2',tm(477)]],
  rows:[['Что искать','Условие руководства'],['Engine speed','2000 rpm'],['Transmission','N · нейтраль'],['Oil flow','At least 18.5 US gal/min']],
  guide:'Rpm — обороты в минуту. At least — как минимум. US gal/min — американские галлоны в минуту. Остальные условия процедуры, включая прогрев, считаем выполненными.',
  rounds:[
   enter('Какой минимальный расход указан для этого режима?','18.5','US gal/min','В строке Oil flow точка разделяет целое и дробную часть.','Нижняя граница равна 18,5 американского галлона в минуту.'),
   choose('В каком учебном протоколе режим подходит для сравнения?',['2000 об/мин, N, 18 US gal/min','1500 об/мин, N, 18,5 US gal/min','2000 об/мин, H, 19 US gal/min'],'Проверь обороты и положение рычага. Значение расхода оценивают потом.','В выбранном протоколе одновременно есть 2000 об/мин и нейтраль N. Сам расход ниже минимума.'),
   choose('На нужном режиме записано 18 US gal/min. Какой вывод обоснован?',['Расход ниже минимума. Причина ещё не установлена','Минимум выполнен, так как 18 — целая часть нормы','Один замер доказывает неисправность насоса'],'В документе у низкого расхода несколько возможных причин.','18 меньше 18,5. В руководстве упомянуты износ насоса подпитки или внутренняя утечка в коробке. По одной цифре их не разделить.')
  ],result:'Сравнил расход с минимумом в нужном режиме и отделил результат измерения от диагноза.'
 },
 {
  id:'open-centre',title:'Нейтраль с открытым центром',
  brief:'Все три золотника распределителя погрузчика стоят в нейтрали. Проследи поток по номерам из легенды.',
  source:army,links:[['Стр. 3-636 · § 3-22, Oil flow with spools in neutral',tm(790)]],drawing:'neutral',
  guide:'Золотник — подвижная деталь, которая открывает и перекрывает каналы. Числа на схеме — номера позиций. Поперечная черта означает закрытый проход.',
  rounds:[
   trace('Набери путь масла от насоса до бака через открытый центр.',['3','9','4'],['3','4','5','9','10'],'Начни с From pump. Ищи прямой проход между входом и выходом.','На этом листе 3 — подача насоса, 9 — центральный проход, 4 — выход к баку.'),
   choose('Что происходит с потоком к цилиндрам в этом положении?',['Золотники перекрывают линии цилиндров','Подача идёт сразу к трём цилиндрам','Из цилиндров масло свободно выходит в бак'],'Посмотри на короткие поперечные черты у ответвлений.','В нейтрали масло проходит через центр, а рабочие линии закрыты. В них может сохраняться давление.'),
   choose('Как по-английски называется проход с номером 9 на этом листе?',['Open center passage','Return passage','Lift spool'],'Ищи слово «центр» в названии.','Open center passage — проход открытого центра. Return passage обозначает отдельный возвратный канал.')
  ],result:'Проследил нейтральный поток и отличил открытый центральный канал от закрытых линий цилиндров.'
 },
 {
  id:'lift-flow',title:'Подъём рамы погрузчика',
  brief:'Золотник подъёма сдвинут. На новом листе изменились номера позиций. Определи, куда поступает масло и откуда возвращается.',
  source:army,links:[['Стр. 3-637 · § 3-22, Oil flow with lift spool actuated',tm(791)]],drawing:'lift',
  guide:'Показан один из двух параллельных цилиндров. Поршень делит его на две полости. Шток — стержень справа. Буквы A и B – названия рабочих портов на корпусе распределителя.',
  rounds:[
   trace('От насоса через обратный клапан к рабочему порту. Выбери три метки по порядку.',['4','11','B'],['4','5','11','15','A','B'],'Найди From pump на этом листе. Веди взгляд по сплошной стрелке.','Насос 4 подаёт масло через открытый обратный клапан 11 к B. На рисунке руководства порт B имеет номер 13.'),
   trace('Теперь проследи возврат от другого рабочего порта через канал до выхода в бак.',['A','15','5'],['4','5','11','15','A','B'],'Начни с порта со стороны штока и следуй пунктиру.','Масло из штоковой полости входит в A, идёт по возвратному каналу 15 к выходу 5.'),
   choose('В какую полость поступает масло при этом подъёме?',['В поршневую, без штока','В штоковую, вокруг стержня','В обе полости из одного порта'],'Проследи соединение B до полости цилиндра.','В описании это closed end. Поршень движется к стороне со штоком, шток выдвигается.')
  ],result:'Прочитал обе ветви распределителя при подъёме рамы погрузчика.'
 },
 {
  id:'makeup',title:'Откуда берётся дополнительное масло?',
  brief:'При опускании тяжёлого ковша на малых оборотах насосу не хватает подачи. Проследи путь подпитки штоковой полости.',
  source:army,links:[['Стр. 3-638 · § 3-22, Anticavitation valve',tm(792)],['Стр. 3-639 · Разрез распределителя',tm(793)]],drawing:'lower',
  guide:'По описанию на стр. 3-638 давление в возвратном канале стало выше давления у A. Клапан 10 открыл дополнительный путь из возвратной линии. На схеме показана часть потока.',
  rounds:[
   choose('Какой порт связан со штоковой полостью?',['A · позиция 12','B · позиция 13','Выход 5'],'Найди стержень справа от поршня.','Порт A соединён со стороной штока, B — с противоположной полостью.'),
   trace('От порта B пройди через возвратный канал и клапан подпитки к другой полости. Выбери четыре метки.',['B','15','10','A'],['A','B','5','10','11','15'],'Ответвление к клапану 10 начинается в канале 15.','Масло от B проходит по каналу 15. Часть потока через противокавитационный клапан 10 поступает к A.'),
   choose('Почему в описанном режиме открылся этот путь?',['В канале 15 давление выше, чем у A','Давление у A выше, чем в канале 15','Золотник вернулся в нейтраль'],'Сравни давление по сторонам клапана 10.','Перепад открывает клапан в сторону A. Подпитка помогает заполнить полость, когда насос один не успевает.')
  ],result:'Нашёл подпитку через противокавитационный клапан при опускании под нагрузкой.'
 },
 {
  id:'closed-centre',title:'Три положения клапана SV10-47C',
  brief:'Прочитай символ картриджного распределителя HydraForce. Каждое окно показывает один режим. Нумерация относится к этому клапану.',
  source:'HydraForce · SV10-47C · 25 SEP 2024',links:[['Лист 1 · Overview и Symbol',valve]],drawing:'closed',
  guide:'S1 и S2 — катушки. В каждом окне верхние порты 2 и 4, нижние 3 и 1. Стрелки задают разрешённое направление. Перекрещённые линии без точки не соединены.',
  rounds:[
   choose('Обе катушки без питания. Что видно в среднем окне?',['Все четыре порта закрыты','Порт 3 соединён с 1','Порт 2 соединён с 4'],'Поперечная черта завершает линию тупиком.','У SV10-47C закрытый центр. Это другое устройство, чем распределитель MW24C с открытым центром.'),
   trace('Выбери окно S1. От порта 3 проследи стрелку до выхода.',['3','4'],['1','2','3','4'],'Посмотри на правое окно. При пересечении продолжай ту же диагональ.','Когда активна S1, разрешены пути 3 → 4 и 2 → 1.'),
   trace('В режиме S2 порт 3 связан с 2. Проследи вторую стрелку до порта 1.',['4','1'],['1','2','3','4'],'Найди стрелку, направленную вниз в окне S2.','В положении S2 разрешены пути 3 → 2 и 4 → 1.')
  ],result:'Сравнил три положения распределителя и прочитал направления по нумерации портов.'
 }
];
// Functional redraws. Numbers follow the legend on each cited sheet, not a standard port assignment.
function diagram(kind){
 const ink='#353553',pressure='#ba5310',ret='#116aa2',fill='#107958';
 const text=(x,y,s,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${ink}">${esc(s)}</text>`;
 const tag=(x,y,s)=>`<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${ink}" stroke-width="1.8"/>${text(x,y+5,s,15)}`;
 const line=(d,color=ink,dots='none')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="${dots}"/>`;
 const arrow=(x,y,a,color=ink)=>`<path d="M-11-6 0 0-11 6Z" transform="translate(${x} ${y}) rotate(${a})" fill="${color}"/>`;
 const frame=(h,alt,body,legend)=>`<figure class="pd-figure">
  <svg viewBox="0 0 340 ${h}" role="img" aria-label="${esc(alt)}">${body}</svg>
  <figcaption>${esc(legend)}</figcaption></figure>`;
 if(kind==='neutral'){
   const branches=[102,170,238].map((x,k)=>`${line('M'+x+' 97 V73 m-10 0h20m-20-9h20m-10 0V47')}
    ${tag(x,31,k+5)}`).join('');
   return frame(174,'Масло идёт от 3 через 9 к 4. Ветви у золотников 5, 6 и 7 закрыты.',
    `${line('M307 97H32',pressure)}${branches}
    ${arrow(215,97,180,pressure)}${arrow(54,97,180,pressure)}
    ${tag(307,97,3)}${tag(170,97,9)}${tag(32,97,4)}
    ${text(45,133,'To reservoir',13)}${text(295,133,'From pump',13)}
    ${text(170,164,'9 · Open center passage',14)}`,
    'Нейтраль. 5 — подъём, 6 — наклон ковша, 7 — челюсти. Схема показывает поток и закрытые ответвления.');
 }
 if(kind==='closed'){
   const cells=['S2','Нейтраль','S1'].map((name,i)=>{
    const x=56+i*114;
    const path=[
      line('M-24 109V45 M24 45V109')+arrow(-24,46,-90)+arrow(24,108,90),
      line('M-24 42v18m-9 0h18 M24 42v18m-9 0h18 M-24 112v-18m-9 0h18 M24 112v-18m-9 0h18'),
      line('M-24 109 24 45 M-24 45 24 109')+arrow(24,45,-53)+arrow(24,109,53)
    ][i];
    return `<g transform="translate(${x} 0)">${text(0,16,name)}
     <rect x="-44" y="42" width="88" height="70" fill="white" stroke="${ink}" stroke-width="2"/>
     ${path}${text(-24,37,2)}${text(24,37,4)}${text(-24,130,3)}${text(24,130,1)}</g>`;
   }).join('');
   return frame(143,'Слева S2 соединяет 3 с 2 и 4 с 1. Центр закрыт. Справа S1 соединяет 3 с 4 и 2 с 1.',cells,
    'Функциональные окна символа. Цифры портов повторены у каждого окна, пружины и приводы опущены.');
 }
 const down=kind==='lower';
 const cylinder=`<rect x="46" y="21" width="231" height="54" fill="${down?'#deeffa':'#fbe2bf'}" stroke="${ink}" stroke-width="2.5"/>
 <rect x="173" y="23" width="102" height="50" fill="${down?'#fbe2bf':'#deeffa'}"/>
 <rect x="160" y="21" width="13" height="54" fill="${ink}"/><rect x="173" y="42" width="153" height="13" fill="#a7b3cb" stroke="${ink}" stroke-width="2"/>
 ${text(104,53,'Поршневая',13)}${text(224,37,'Штоковая',12)}${text(303,34,'Шток',12)}`;
 const supply=down?246:78,drain=down?78:246;
 const flow=`${line('M'+supply+' 251V75',pressure)}${line('M'+drain+' 75V251',ret,'7 4')}
 ${arrow(supply,81,-90,pressure)}${arrow(supply,217,-90,pressure)}
 ${arrow(drain,145,90,ret)}${arrow(drain,230,90,ret)}
 ${tag(78,111,'B')}${tag(246,111,'A')}
 ${tag(supply,178,11)}${tag(drain,178,15)}
 ${tag(supply,251,4)}${tag(drain,251,5)}
 ${text(supply,285,'От насоса')}${text(drain,285,'В бак')}`;
 const makeup=`${line('M78 203H135V158H246',fill,'3 3')}${arrow(240,158,0,fill)}
 ${tag(184,158,10)}<circle cx="78" cy="203" r="4" fill="${fill}"/><circle cx="246" cy="158" r="4" fill="${fill}"/>
 ${text(161,226,'Подпитка',13)}`;
 return frame(298,down?'От насоса 4 через 11 к A. От B через 15 в бак 5 и через 10 к A.':'От насоса 4 через 11 к B. Из A через 15 в бак 5.',
  cylinder+flow+(down?makeup:''),
  'Сплошная линия — подача, штриховая — возврат. 11 — обратный клапан, 15 — возвратный канал.'+(down?' По точкам — подпитка через клапан 10.':''));
}
function reference(task){
 const data=task.rows?`<table class="pd-table"><thead><tr>${task.rows[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')}</tr></thead>
 <tbody>${task.rows.slice(1).map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</tbody></table>`:diagram(task.drawing);
 return `<article class="pd-sheet panel">
 <span class="pd-note">${task.rows?'Сокращённая таблица':'Упрощённая схема'}</span><h2>${esc(task.source)}</h2>${data}<p>${esc(task.guide)}</p>
 <footer>${task.links.map(([label,href])=>`<a href="${esc(href)}" target="_blank" rel="noreferrer noopener">${esc(label)} ${icon('out',14)}</a>`).join('')}
 <small>Учебный пересказ. Для открытия оригинала нужен интернет.</small></footer></article>`;
}
const accept=(r,v)=>r.choices?v===0:r.path?Array.isArray(v)&&v.length===r.path.length&&v.every((n,i)=>n===r.path[i]):
 typeof v==='string'&&(r.unit==='артикул'?v.trim()===r.key:/^\d+(?:[,.]\d+)?$/.test(v.trim())&&Number(v.replace(',','.'))===Number(r.key));
function safeAnswer(r,v){
 if(r.choices)return Number.isInteger(v)&&v>=0&&v<r.choices.length?v:null;
 if(r.path)return Array.isArray(v)&&v.length<=r.path.length&&new Set(v).size===v.length&&v.every(p=>r.ports.includes(p))?v.slice():[];
 return typeof v==='string'?v.slice(0,26):'';
}
function render(box,index,api){
 const task=tasks[index];
 if(!task)return;
 const prev=api.draft?.id===task.id?api.draft:null;
 const answers=[];
 // Never trust a stored stage counter. Re-check each response after an import.
 for(const r of task.rounds){
   const v=safeAnswer(r,prev?.answers?.[answers.length]);
   if(!accept(r,v))break;
   answers.push(v);
 }
 let solved=answers.length>0&&(prev?.solved===true||answers.length===task.rounds.length);
 let step=answers.length-Number(solved),finished=false;
 let value=safeAnswer(task.rounds[step],solved?answers[step]:prev?.value);
 let hinted=prev?.hinted===true;
 box.innerHTML=`<div class="pd-main"><p class="pd-brief">${esc(task.brief)}</p>
 <div class="pd-layout">${reference(task)}<section class="pd-quiz panel"></section></div>
 <p class="pd-safe">Разбор документации на учебном примере. Данные относятся только к указанной модели. Для работ на машине нужны полный порядок изготовителя и допуск.</p></div>`;
 const pane=box.querySelector('.pd-quiz');
 const save=()=>api.save({id:task.id,answers,solved,value,hinted});
 const $=s=>pane.querySelector(s);
 function draw(){
   const r=task.rounds[step],last=step===task.rounds.length-1;
   let control;
   if(r.path){
    control=`<p>Нажимай метки по ходу масла. Нужно меток · ${r.path.length}</p>
     <div class="pd-trace" aria-live="polite"></div><div class="pd-ports">${r.ports.map(x=>`<button type="button" data-pd-port="${esc(x)}">${esc(x)}</button>`).join('')}</div>
     <button type="button" class="pd-clear">${icon('back',16)} Убрать последнюю метку</button>`;
   }else if(r.choices){
    control=`<div class="pd-options">${shuffle(r.choices.map((_,k)=>k)).map(k=>`<button type="button" data-pd-option="${k}">${esc(r.choices[k])}</button>`).join('')}</div>`;
   }else{
    control=`<label class="pd-field"><input type="text" class="pd-value" aria-label="Ответ · ${esc(r.unit)}" maxlength="26" inputmode="${r.unit==='артикул'?'numeric':'decimal'}" autocomplete="off" value="${esc(value)}"><span>${esc(r.unit)}</span></label>`;
   }
   pane.innerHTML=`<form data-pd-round="${step}"><span class="pd-note">Задача ${step+1} из ${task.rounds.length}</span>
   <h2 tabindex="-1">${esc(r.q)}</h2>${control}
   <div class="pd-actions"><button type="submit" class="pd-check btn primary">Проверить</button>
    <button type="button" class="pd-hint">${icon('guide',16)} Подсказка</button></div></form>
    <p class="pd-clue" hidden>${esc(r.hint)}</p>
    <div class="pd-answer" role="status"></div>
    <button type="button" class="btn primary ${last?'pd-finish':'pd-next'}" hidden>${last?'Завершить задание':'Следующий вопрос'} ${icon('next',16)}</button>`;
   const form=$('form'),reply=$('.pd-answer'),next=reply.nextElementSibling;
   const current=()=>box.contains(form)&&!finished;
   function paint(){
    if(!current())return;
    if(r.choices){
      form.querySelectorAll('[data-pd-option]').forEach(b=>b.setAttribute('aria-pressed',String(value===+b.dataset.pdOption)));
    }else if(r.path){
      $('.pd-trace').textContent=value.length?value.join(' → '):'Начало пути';
      $('.pd-clear').disabled=!value.length;
      form.querySelectorAll('[data-pd-port]').forEach(b=>b.disabled=value.includes(b.dataset.pdPort)||value.length===r.path.length);
    }
    $('.pd-clue').hidden=!hinted||solved;
    reply.textContent='';
   }
   function changed(v){
    if(solved||!current())return;
    value=v;paint();save();
   }
   function success(){
    form.querySelectorAll('button,input').forEach(el=>el.disabled=true);
    $('.pd-actions').hidden=true;
    $('.pd-clue').hidden=true;
    if(r.path){$('.pd-clear').hidden=true;$('.pd-ports').hidden=true}
    reply.classList.add('pd-good');reply.textContent='Верно. '+r.why;
    next.hidden=false;
   }
   form.querySelectorAll('[data-pd-option]').forEach(b=>b.onclick=()=>changed(+b.dataset.pdOption));
   form.querySelectorAll('[data-pd-port]').forEach(b=>b.onclick=()=>changed([...value,b.dataset.pdPort]));
   if(r.path)$('.pd-clear').onclick=()=>changed(value.slice(0,-1));
   const input=$('.pd-value');if(input)input.oninput=()=>changed(input.value);
   $('.pd-hint').onclick=()=>{
    if(!current()||solved)return;
    hinted=true;api.hint();paint();save();
    $('.pd-clue').scrollIntoView({block:'nearest'});
   };
   form.onsubmit=e=>{
    e.preventDefault();if(solved||!current())return;
    if(input)value=input.value;
    if(!accept(r,value)){
      const incomplete=r.path?value.length<r.path.length:r.choices?value===null:!value.trim();
      if(!incomplete){hinted=true;api.hint();$('.pd-clue').hidden=false}
      reply.textContent=incomplete?'Дай полный ответ, затем проверь его.':r.path?'Путь не совпадает со схемой. Убери лишние метки и сверь направление стрелок.':
       r.choices?'Этот вариант не подходит. Сверь условие с документом.':'Сверь цифры и введи ответ без единиц измерения.';
      if(input)input.select();
      save();reply.scrollIntoView({block:'nearest'});return;
    }
    solved=true;answers.push(value);save();success();
    next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});
   };
   next.onclick=()=>{
     if(!current()||!solved)return;
     if(last){finished=true;next.disabled=true;api.finish(task.result);return}
     step++;solved=false;hinted=false;value=safeAnswer(task.rounds[step]);save();draw();
     $('h2').focus({preventScroll:true});pane.scrollIntoView({block:'nearest'});
   };
   paint();
   if(solved)success();
 }
 draw();
}
window.ProModules.docs={tasks:tasks.map(({id,title,brief})=>({id,title,brief})),render};
})();
