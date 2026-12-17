(() => {
'use strict';
const {esc,icon}=Lab;
// Full replies only. Matching fragments could accept the opposite meaning.
function normalize(text){
 return text.toLowerCase().replace(/(\d)\s*°\s*c\b/g,'$1 degrees celsius')
   .replace(/([a-z])[-‑]([a-z])/g,'$1 $2').replace(/[’‘]/g,"'")
   .replace(/(^|\s)[.,](?=\d)/g,(_,space)=>space+'0.')
   .replace(/(\d)[.,](\d+)/g,(_,whole,fraction)=>whole+' point '+fraction.replace(/0+$/,'').padEnd(1,'0'))
   .replace(/\b(i'm|we're|they're|it's|he's|she's|that's|there's|i'll|we'll|i've|we've)\b/g,
     w=>w.replace(/'(m|re|s|ll|ve)$/,(all,s)=>' '+({m:'am',re:'are',s:'is',ll:'will',ve:'have'})[s]))
   .replace(/\b(can't|can not)\b/g,'cannot').replace(/\bwon't\b/g,'will not')
   .replace(/\b(is|was|are|were|do|does|did|have|has)n't\b/g,'$1 not')
   .replace(/[.?!,;:“”"]/g,' ').replace(/\s+/g,' ').trim()
   .replace(/^please /,'').replace(/ please$/,'');
}
const turn=(line,ru,goal,sample,alternative,tip)=>({line,ru,goal,sample,tip,
 accepts:text=>{
   if(typeof text!=='string'||text.length>160)return false;
   const a=normalize(text);
   return a===normalize(sample)||alternative.test(a);
 }});
const tasks=[];
const dialogue=(id,title,brief,level,...turns)=>tasks.push({id,title,brief,level,turns});

dialogue('radio','Связь у погрузчика','Ты за ограждением. Видишь ковш, но из-за груза не видно машиниста. Не входи в рабочую зону.','A1',
 turn('Where are you now?','Где ты сейчас?','Скажи, что ты за ограждением.',
  'I am behind the barrier.',/^(?:i am |i am standing |standing )?behind the (?:fence|safety fence|safety barrier|barrier)(?: now)?$/,
  'Сначала назови себя — I am. За ограждением — behind the barrier.'),
 turn('Can you see the operator?','Ты видишь машиниста?','Скажи, что не видишь его.',
  'No, I cannot see him.',/^(?:no )?i cannot(?: see (?:the (?:operator|driver)|him|her|them))?$/,
  'Отрицание возможности — cannot или can’t. После see можно сказать him.'),
 turn('Stay there. What do you need?','Оставайся там. Что тебе нужно?','Попроси напарника позвать мастера.',
  'Can you call the supervisor?',/^(?:(?:could|can|will|would) you )?(?:call|get|radio) (?:our|the|my) (?:supervisor|foreman|team leader|manager|boss)(?: for me)?$/,
  'Вежливая просьба начинается с Can you или Could you. Позвать — call, мастер — supervisor.'));

dialogue('parts','Два фильтра на полке','На складе готовы масляный и воздушный фильтры. Уточни поручение, повтори его и сообщи, где лежит фильтр.','A1',
 turn('Bring me the filter, please.','Принеси фильтр, пожалуйста.','На полке два разных фильтра. Спроси, какой нужен.',
  'Which filter do you need?',/^(?:(?:which|what) (?:one|filter|type of filter|kind of filter)(?: do you (?:need|want|mean))?|do you (?:need|want) (?:the oil filter or the air filter|the air filter or the oil filter))$/,
  'Which filter — «какой из фильтров». Потом поставь do you need.'),
 turn('The air filter. Can you repeat that?','Воздушный фильтр. Повторишь?','Повтори вслух, какой именно фильтр нужен.',
  'You need the air filter.',/^(?:yes )?(?:you (?:need|want) |it is |i will bring (?:you )?)?(?:the |an )?air filter$/,
  'Воздух — air. В названии детали air ставится перед filter.'),
 turn('Where is it?','Где он?','Фильтр внутри синей коробки. Ответь коллеге.',
  'It is in the blue box.',/^(?:(?:it|the (?:air )?filter) is )?(?:in|inside) (?:the|a) blue box$/,
  'Где находится предмет? Начни с It is. Для «внутри» нужно in или inside.'));

dialogue('size','Сверка размера по рации','Мастер диктует размер торцевой головки. Связь прерывается. Перед выдачей инструмента сверь размер и количество.','A1',
 turn('I need a socket. Did you hear the size?','Мне нужна торцевая головка. Размер было слышно?','Попроси повторить размер.',
  'Could you repeat the size?',/^(?:(?:could|can|will|would) you )?(?:repeat (?:that|it|the (?:number|size|socket size))|say (?:that|it|the (?:size|number)) again)(?: for me)?$/,
  'Начни с Could you. Повторить — repeat, размер — size.'),
 turn('Nineteen millimetres. Read that back to me.','Девятнадцать миллиметров. Повтори, что услышал.','Повтори размер вместе с единицей. Можно цифрами.',
  'Nineteen millimetres.',/^(?:it is |you need |a |the (?:socket )?size is )?(?:19|nineteen) ?(?:mm|millimet(?:er|re)s)(?: socket)?$/,
  'Nineteen — 19, ninety — 90. К числу добавь mm или millimetres.'),
 turn('Can you check how many we have?','Можешь проверить, сколько у нас таких?','В ящике две головки нужного размера. Скажи, что у вас их две.',
  'We have two sockets.',/^(?:(?:we|i) have(?: got)? |there are )(?:2|two)(?: sockets| of them)?(?: in the (?:box|drawer|toolbox))?$/,
  'У нас есть — We have. Две головки — two sockets, с буквой s на конце.'));

dialogue('leak','След масла на стоянке','Стоящий грузовик выведен из работы. Ты заметил масло под двигателем, но место утечки пока неизвестно.','A1+',
 turn('What did you see under the truck?','Что ты заметил под грузовиком?','Скажи, что увидел масло.',
  'I saw oil.',/^(?:(?:i|we) (?:saw|found|noticed|spotted)|there was) (?:some |a (?:pool|puddle|patch) of )?oil(?: (?:under|beneath) (?:it|the (?:truck|engine)))?$/,
  'Что увидел тогда? Прошедшая форма see — saw. Масло — oil.'),
 turn('Where exactly was the oil?','Где именно было масло?','Уточни место — под двигателем.',
  'It was under the engine.',/^(?:(?:it|the oil) (?:was|is) |(?:i|we) (?:saw|found) (?:it|oil) )?(?:right |directly )?(?:under|below|beneath|underneath) the (?:engine|motor)$/,
  'Можно начать с It was. Под двигателем — under the engine.'),
 turn('Is it coming from the filter?','Оно течёт из фильтра?','Честно скажи, что пока не знаешь, откуда течь.',
  'I do not know yet.',/^(?:(?:i|we) (?:do not know|cannot tell)(?: where (?:it is coming from|the leak is))?(?: yet)?|(?:i am|we are) not sure(?: yet)?|the (?:source|cause) is (?:still )?unknown)$/,
  'Фраза I don’t know означает «я не знаю». В конце можно добавить yet — «пока».'));

dialogue('boom','Медленная стрела','На видео с экскаватором стрела медленно поднимается после прогрева. Поворот платформы в норме. Передай три наблюдения.','A2',
 turn('What is the boom doing?','Что сейчас делает стрела?','Сообщи, что стрела медленно поднимается.',
  'The boom is rising slowly.',/^(?:it|the boom) is (?:(?:rising|lifting|moving up|going up) (?:very |too )?slowly|slowly (?:rising|lifting|moving up|going up))$/,
  'Действие сейчас — is rising или is going up. Медленно — slowly.'),
 turn('When does that happen?','Когда это происходит?','Объясни, что так бывает, когда масло горячее. Используй when.',
  'It happens when the oil is hot.',/^(?:(?:it|this|that) happens |(?:it|the boom) (?:is slow|slows down|rises slowly) )?when the (?:hydraulic )?oil (?:is|gets) (?:hot|warm)$/,
  'When означает «когда». Затем назови масло и его состояние — the oil is hot.'),
 turn('Is the swing slow too?','Поворот платформы тоже замедлился?','Ответь, что поворот работает нормально.',
  'No, the swing is normal.',/^(?:no )?(?:it|the swing|the swing function|the rotation) (?:(?:is|seems) (?:normal|fine|ok|okay)|(?:works|moves|operates|runs) (?:normally|fine|well|as usual)|is working normally)$/,
  'Поворот платформы — swing. Для состояния подойдёт is normal, для действия — works normally.'));

dialogue('gauge','Показания пневмосистемы','Машина уже остановлена. В журнале записано 6,5 бар, предупреждение горит. Причину не проверяли. Число учебное.','A2',
 turn('What was the air pressure?','Каким было давление воздуха?','Передай 6,5 бар. Напиши число словами или цифрами с единицей.',
  'It was six point five bar.',/^(?:(?:it|the (?:air )?pressure) was |the (?:gauge|reading) (?:showed|was) |i (?:read|saw) )?(?:6|six) point (?:5|five) ?bars?$/,
  'Десятичная точка читается как point. «Шесть целых пять десятых» — six point five. Единица — bar.'),
 turn('Was the warning light on?','Сигнальная лампа горела?','Подтверди, что в момент записи лампа горела.',
  'Yes, it was on.',/^(?:(?:yes )?(?:it|the (?:warning )?light|the lamp) was (?:on|lit|still on)|yes it was)$/,
  'Состояние в прошлом — was. Горела — was on. Можно кратко ответить Yes, it was.'),
 turn('Have you checked the compressor yet?','Компрессор уже проверяли?','Скажи, что пока не проверяли. Употреби have not или haven’t.',
  'We have not checked it yet.',/^(?:no )?(?:i|we) have not(?: (?:checked|tested|inspected) (?:it|the compressor))?(?: yet)?$/,
  'Для результата к этому моменту возьми have not checked. В конце можно добавить yet.'));

dialogue('engine','Почему остановили дизель','По инструкции машину безопасно остановили и заглушили двигатель после сигнала давления масла. Замер давления ещё не выполнен.','A2',
 turn('What did you do first?','Что вы сделали в первую очередь?','Скажи, что вы остановили машину.',
  'We stopped the machine.',/^(?:we|i) (?:safely )?stopped (?:the (?:machine|truck|vehicle)|it)(?: safely| first)?$/,
  'Для законченного действия stop становится stopped. Машина здесь — the machine или the vehicle.'),
 turn('Why did you shut down the engine?','Зачем вы заглушили двигатель?','Назови причину через because. Загорелась лампа давления масла.',
  'Because the oil pressure light came on.',/^(?:(?:we|i) (?:stopped (?:it|the engine)|shut (?:it|the engine) down|shut down the engine|turned off the engine) )?because the oil (?:pressure )?(?:warning )?(?:light|lamp) (?:came on|lit up|was on)$/,
  'После because назови лампу — the oil pressure light. Загорелась — came on. Отказ насоса пока не доказан.'),
 turn('Do we have a pressure reading?','У нас есть замер давления?','Скажи, что вы ещё не измерили давление.',
  'We have not measured the pressure yet.',/^(?:no )?(?:we|i) (?:(?:have not (?:measured|checked)|did not (?:measure|check)) (?:it|(?:the )?(?:oil )?pressure)|do not have a (?:pressure )?reading)(?: yet)?$/,
  'Мы ещё не измерили — We haven’t measured. Назови величину — the pressure, затем при желании добавь yet.'));

dialogue('gear','Шум при переключении','По словам водителя, гул начался вчера на третьей передаче. В тот момент грузовик ехал в гору. Сама причина ещё не установлена.','A2',
 turn('When did the noise start?','Когда появился шум?','Скажи, что шум начался вчера. Нужен глагол в прошедшем времени.',
  'It started yesterday.',/^(?:it|the (?:noise|sound|hum|humming)) (?:started|began|appeared) yesterday$/,
  'Слово yesterday указывает на прошлое. «Начался» — started или began.'),
 turn('Which gear was the truck in?','На какой передаче ехал грузовик?','Ответь, что машина была на третьей передаче.',
  'It was in third gear.',/^(?:(?:it was|the truck was|we were) )?in (?:third|3rd)(?: gear)?$/,
  'На третьей передаче — in third gear. Можно начать с It was.'),
 turn('What was the truck doing then?','Что в тот момент делал грузовик?','Опиши, как грузовик ехал в гору в этот момент.',
  'The truck was going uphill.',/^(?:it|the truck|the vehicle) was (?:(?:going|moving|travelling|traveling|driving) (?:uphill|up the hill|up a hill)|climbing (?:a|the) hill)$/,
  'Движение длилось в тот момент. После was нужен глагол с ing. В гору — uphill.'));

dialogue('wheel','После ремонта колеса','Вчера в мастерской заменили колесо. По результатам контрольной проверки шум исчез, но вибрация осталась. Результат нужно передать старшему механику.','A2',
 turn('What did the team replace yesterday?','Что бригада заменила вчера?','Сообщи, что вы заменили колесо.',
  'We replaced the wheel.',/^(?:we|they|the team) (?:replaced|changed) (?:a|the) wheel(?: yesterday)?$/,
  'Заменили — replaced или changed. Wheel — колесо в сборе, tyre — шина.'),
 turn('Did that fix both problems?','Это устранило обе проблемы?','Соедини два факта через but. Шум исчез, но вибрация осталась.',
  'The noise is gone but the vibration remains.',/^(?:no )?the noise (?:is gone|has gone|went away|stopped|has stopped|disappeared) but (?:the vibration (?:remains|is still there|is still present|continues|has not gone away)|(?:it|the truck) still vibrates)$/,
  'Поставь but между двумя фактами. Исчез — is gone, сохраняется — remains или is still there.'),
 turn('What will you do next?','Что ты сделаешь дальше?','Пообещай сообщить о вибрации мастеру.',
  'I will tell the supervisor about the vibration.',/^(?:i|we) will (?:tell (?:the|my|our) (?:foreman|supervisor|team leader|boss) about (?:it|the vibration)|report (?:it|the vibration) to (?:the|my|our) (?:supervisor|foreman|team leader|boss))$/,
  'Начни с I will. Далее «сообщить мастеру о…» — tell the supervisor about…'));

dialogue('handover','Сдать смену без догадок','В смену перегрелся двигатель. Вы остановили машину, так как увидели пар. Причина не установлена. Если предупреждение вернётся, работу нужно безопасно остановить.','A2',
 turn('What happened to the engine?','Что произошло с двигателем?','Назови событие — двигатель перегрелся.',
  'The engine overheated.',/^(?:it|the (?:engine|motor)) (?:overheated|got too hot|was overheating)$/,
  'Перегреться — overheat. В прошедшем времени — overheated. Не добавляй непроверенную причину.'),
 turn('What did you see and what did you do?','Что вы увидели и как поступили?','Скажи через so, что вы увидели пар и поэтому остановились.',
  'We saw steam so we stopped.',/^(?:we|i) (?:saw|noticed) (?:some )?steam so (?:we|i) (?:safely )?stopped(?: the (?:machine|truck|vehicle|engine))?$/,
  'Сначала наблюдение saw steam. Затем so — «поэтому» — и ваше решение в прошедшем времени.'),
 turn('What will you do if the warning comes back?','Что ты сделаешь, если предупреждение вернётся?','Скажи, что остановишь работу, если предупреждение вернётся. Используй if.',
  'I will stop work if the warning returns.',/^(?:(?:i|we) will stop(?: work| working| the machine)? if (?:the (?:warning|alarm)|it) (?:returns|comes back)|if (?:the (?:warning|alarm)|it) (?:returns|comes back) (?:we|i) will stop(?: work| working| the machine)?)$/,
  'Для решения подойдёт I will stop work. После if поставь настоящее время — the warning returns.'));


// Radio drills use exact readbacks. Unit conversions and rounded numbers are
// deliberately not accepted. The colleague needs the original reading.
const unitNames={
 s:['seconds','с',/(?:seconds?|sec|s)/],mm:['millimetres','мм',/(?:mm|millimet(?:er|re)s)/],
 C:['degrees Celsius','°C',/(?:degrees? celsius|celsius|degrees? c|c)/],
 kPa:['kilopascals','кПа',/(?:kpa|kilopascals?)/],
 rpm:['revolutions per minute','об/мин',/(?:rpm|rev\/min|revolutions per minute|revs per minute)/],
 bar:['bar','бар',/bars?/],
 L:['litres','л',/(?:l|lit(?:er|re)s)/],
 euro:['euros','€',/(?:eur|euros?|€)/],
 min:['minutes','мин',/(?:min|mins|minutes?)/],
 clamps:['clamps','хомутов',/(?:hose )?clamps/]
};
const ones='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens='zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
function say(n){
 if(n<20)return ones[n];
 if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');
 const base=n>=1000?1000:100;
 return say(Math.floor(n/base))+(base===1000?' thousand':' hundred')+(n%base?' '+say(n%base):'');
}
const words=n=>{
 const [a,b]=String(n).split('.');
 return say(+a)+(b?' point '+b.split('').map(v=>ones[+v]).join(' '):'');
};
function reading([name,ru,unit],number,second,correction=false){
 const [u,r,unitPattern]=unitNames[unit],spoken=words(number);
 const digits=String(number).split('').map(v=>v==='.'?'point':ones[+v]).join(' ');
 const numeric=String(number).replace('.',' point ');
 const variants=[numeric,spoken,digits,spoken.replace(/hundred /g,'hundred and ')];
 const answer=new RegExp('^(?:'+variants.join('|')+') ?(?:'+unitPattern.source+')$');
 const subject=normalize(name),prefixes=['it was ','it is ','i heard ','you said ','the reading was ','the reading is ','that is ','confirmed ',
   subject+' was ',subject+' is ','the '+subject+' was ','the '+subject+' is '];
 const sample=spoken[0].toUpperCase()+spoken.slice(1)+' '+u+'.';
 const start=correction?'Correction. ':second?'Next. ':'';
 const line=start+name+' — '+spoken+' '+u+'. Read that back.';
 const reply=turn(line,(correction?'Поправка. ':'')+ru+' — '+String(number).replace('.',',')+' '+r+'. Повтори.',
   (correction?'Передай исправленное значение. ':'Повтори показание с единицей. ')+
   'Можно цифрами или словами. Если не расслышал, попроси напарника повторить по-английски.',
   sample,answer,'Передай число и единицу из протокола. '+u+' — '+r+'.'+
     (Number.isInteger(number)?' Для переспроса подойдёт Could you repeat that?':' Слово point отделяет дробную часть.'));
 const bare=text=>{
   const v=normalize(text).replace(/^(\d)[ ,](\d{3})(?=\s*(?:rpm|rev))/,'$1$2');
   for(const p of prefixes)if(v.startsWith(p))return v.slice(p.length);
   return v;
 };
 const readback=text=>typeof text==='string'&&text.length<=160&&answer.test(bare(text));
 const clarify='I repeat. '+name+'. '+String(number).split('').map(v=>v==='.'?'point':ones[+v]).join(', ')+'. '+u+'.';
 return {...reply,accepts:readback,clarify,explain:text=>{
   const a=bare(text);
   if(/\b(?:not|no|or|maybe)\b/.test(a))
     return 'Отрицание, сомнение или два варианта не подтверждают показание. Если сомневаешься, попроси повторить. Затем назови одно число и единицу.';
   if(/^\d+[.,]\d{3}\s*(?:rpm|rev)/i.test(text.trim()))
     return 'Передай обороты целым числом без разделителя тысяч. Можно написать rpm после числа.';
   if(variants.some(v=>a===v||a.startsWith(v+' ')||a.startsWith(v)&&/^[a-z€]/.test(a.slice(v.length))))
     return 'Проверь единицу измерения. Напарник назвал '+u+' ('+r+'). Сохрани её при передаче.';
   if(/\b(?:ninety|nineteen|thirty|thirteen|eighteen|eighty|fifteen|fifty|fourteen|forty)\b/.test(a))
     return 'Сверь десятки. Слова на teen обозначают числа от 13 до 19, на ty — целые десятки. Запроси повтор по цифрам.';
   return (correction?'Старое значение больше не подходит. ':'')+'Проверь каждую цифру. В дробях point означает запятую. Скажи «Could you repeat that?» и передай число вместе с единицей.';
 }};
}
const clarifyRequest=/^(?:(?:(?:could|can|would|will) you (?:please )?)?(?:repeat(?: (?:that|it|the number|the reading|the value|the last part|the measurement))?|say (?:it|that|the number|the reading) again)(?: (?:more slowly|slowly|digit by digit|for me))?|say again|come again|i did not (?:hear|catch) (?:it|that))$/;
// In the first six calls, the learner chooses what to ask first. The partner
// gives the two records in that order. The conclusion always uses BOTH records.
function compare(id,title,brief,labels,first,second,values,summary){
 const opener={
   line:'I have both figures. Which one do you need first?',
   ru:'У меня оба значения. Какое тебе сообщить первым?',
   goal:'Спроси полным вопросом про одно из двух значений. Напарник начнёт с него.',
   sample:first[0],
   tip:'В прямом вопросе вспомогательный глагол или форма be стоят перед подлежащим. Можно спросить так. '+first[0]+' Или начни с другого значения. '+second[0]
 };
 const which=text=>second[1].test(normalize(text))?1:0;
 opener.modelFor=text=>which(text)?second[0]:first[0];
 opener.accepts=text=>typeof text==='string'&&text.length<=160&&[first,second].some(([,pattern])=>pattern.test(normalize(text)));
 const branch=(repeat,choice)=>{
   const v=repeat?1:0,k=choice?which(choice):0;
   return [opener,reading(labels[k],values[v][k],false),reading(labels[1-k],values[v][1-k],true),summary[v]];
 };
 tasks.push({id,title,brief,level:'A2',branch,turns:branch(false),style:'Выбери порядок запросов'});
}
compare('cycle','Секундомер у погрузчика','Сверь время подъёма стрелы на холодном и на горячем масле. Оба теста выполнены с одинаковой нагрузкой.',
 [['Cold lift time','Время на холодном масле','s'],['Hot lift time','Время на горячем масле','s']],
 ['What was the cold lift time?',/^(?:what was the (?:cold (?:lift time|time|reading)|(?:time|reading) (?:when (?:it|the oil) was cold|on cold oil))|how long did it take (?:when (?:it|the oil) was cold|on cold oil)|can you give me the cold (?:time|reading))$/],
 ['What was the hot lift time?',/^(?:what was the (?:hot (?:lift time|time|reading)|(?:time|reading) (?:when (?:it|the oil) was hot|on hot oil))|how long did it take (?:when (?:it|the oil) was hot|on hot oil)|can you give me the hot (?:time|reading))$/],
 [[5.2,8.4],[8.1,5.7]],
 [
 turn('When did it take longer?','Когда подъём занимал больше времени?','Сравни секунды. Через when скажи, при какой температуре масла подъём длился дольше.',
 'It took longer when the oil was hot.',/^(?:it took longer|the (?:lift|boom) was slower|the time was longer) when the (?:hydraulic )?oil was hot$/,
 'Больше секунд — дольше. Take в прошлом становится took. После when назови состояние масла в прошлом.'),
 turn('When did it take longer?','Когда подъём занимал больше времени?','Сравни секунды. Через when скажи, при какой температуре масла подъём длился дольше.',
 'It took longer when the oil was cold.',/^(?:it took longer|the (?:lift|boom) was slower|the time was longer) when the (?:hydraulic )?oil was cold$/,
 'Больше секунд — дольше. Take в прошлом становится took. После when назови состояние масла в прошлом.')
 ]);
compare('hubs','Нагрев колёс','Грузовик остановлен после предупреждения. Сравни температуру левого и правого колёс по журналу. Мастер сообщил о перегреве более горячего колеса. Причина ещё неизвестна.',
 [['Left wheel','Левое колесо','C'],['Right wheel','Правое колесо','C']],
 ['How hot was the left wheel?',/^(?:how hot was the left wheel|what was the (?:left (?:wheel )?temperature|temperature (?:of|on) the left (?:wheel|side)|left reading))$/],
 ['How hot was the right wheel?',/^(?:how hot was the right wheel|what was the (?:right (?:wheel )?temperature|temperature (?:of|on) the right (?:wheel|side)|right reading))$/],
 [[46,87],[93,51]],
 ['right','left'].map(side=>turn('Why did you stop?','Почему вы остановились?',
 'Объясни через because, какое колесо перегрелось. Причину нагрева пока не называй.',
 'We stopped because the '+side+' wheel was too hot.',new RegExp('^(?:we|i) stopped(?: the (?:machine|truck|vehicle))? because the '+side+' wheel (?:was (?:too )?hot|overheated|was overheating|got too hot)$'),
 'Сначала действие в прошлом — stopped. Потом because, сторона и состояние колеса. Left — левое, right — правое.')));
compare('fuel-drop','Перепад на фильтре','В учебном протоколе давления топлива есть вход и выход фильтра. Допустимая разность до 40 кПа включительно. При превышении вы сообщили мастеру, в остальных случаях записали результат.',
 [['Inlet pressure','Давление на входе','kPa'],['Outlet pressure','Давление на выходе','kPa']],
 ['What was the inlet pressure?',/^(?:what was the (?:input|inlet) pressure|what was the pressure (?:at the (?:input|inlet)|before the filter)|can you give me the inlet pressure)$/],
 ['What was the outlet pressure?',/^(?:what was the (?:output|outlet) pressure|what was the pressure (?:at the (?:output|outlet)|after the filter)|can you give me the outlet pressure)$/],
 [[375,325],[365,335]],
 [
 turn('What did the pressure drop tell you?','Что показал перепад давления?','Скажи, был ли перепад слишком большим или в норме. Добавь ваше действие через so.',
 'The drop was too high so we reported it.',/^the (?:pressure )?drop was (?:too high|above the limit) so (?:we|i) (?:reported it|told the (?:supervisor|foreman)|reported it to the (?:supervisor|foreman))$/,
 'Вычти выход из входа и сравни с 40. Drop — перепад. После so («поэтому») поставь результат. Сообщили — reported it.'),
 turn('What did the pressure drop tell you?','Что показал перепад давления?','Скажи, был ли перепад слишком большим или в норме. Добавь ваше действие через so.',
 'The drop was normal so we recorded it.',/^the (?:pressure )?drop was (?:normal|within (?:the )?limits|within the limit|below the limit) so (?:we|i) (?:recorded it|logged it|wrote it down)$/,
 'Вычти выход из входа и сравни с 40. Drop — перепад. После so («поэтому») поставь результат. Записали — recorded it.')
 ]);
compare('shaft','Обороты на одном кадре','На записи стенда сравни обороты двигателя и первичного вала КПП в один момент. Напарник хочет услышать только наблюдение.',
 [['Engine speed','Частота вращения двигателя','rpm'],['Input shaft speed','Частота вращения первичного вала','rpm']],
 ['What was the engine speed?',/^(?:what was the engine (?:speed|rpm)|how fast was the engine (?:running|turning|spinning)|what was the speed of the engine)$/],
 ['What was the input shaft speed?',/^(?:what was the (?:input )?shaft (?:speed|rpm)|how fast was the (?:input )?shaft (?:turning|spinning|rotating)|what was the speed of the (?:input )?shaft)$/],
 [[1800,1500],[1650,1650]],
 [
 turn('Were they turning at the same speed?','Они вращались с одинаковой скоростью?','Ответь полным предложением. Если скорости разные, скажи, что вращалось быстрее.',
 'No, the engine was turning faster.',/^(?:no )?the engine was (?:turning|spinning|running|rotating) faster(?: than the (?:input )?shaft)?$/,
 'Описываем процесс тогда — was turning. Быстрее — faster. Числа говорят только о скорости.'),
 turn('Were they turning at the same speed?','Они вращались с одинаковой скоростью?','Ответь полным предложением. Если скорости разные, скажи, что вращалось быстрее.',
 'Yes, they were turning at the same speed.',/^(?:yes )?(?:they|both|the engine and the (?:input )?shaft) were (?:turning|spinning|rotating) at the same speed$/,
 'Для двух объектов используй they were turning. С одинаковой скоростью — at the same speed.')
 ]);
compare('quote','Заказ с доставкой','Склад прислал две цены. В учебной смете бюджет 100 евро вместе с доставкой. Если сумма выше, нужно запросить согласование. В пределах бюджета можно подтвердить заказ.',
 [['Part price','Цена детали','euro'],['Delivery charge','Стоимость доставки','euro']],
 ['How much was the part?',/^(?:how much (?:was the part|did the part cost)|what was the (?:part price|price of the part|cost of the part))$/],
 ['How much was delivery?',/^(?:how much (?:was (?:the )?(?:delivery|shipping)|did (?:delivery|shipping) cost)|what was the (?:delivery (?:charge|price|cost)|cost of delivery))$/],
 [[85,20],[72,18]],
 [
 turn('Can we confirm the order?','Можно подтвердить заказ?','Сложи суммы. Назови решение и объясни причину через because.',
 'I will ask for approval because we are over budget.',/^(?:no )?(?:i|we) will (?:ask for|get|request) approval because (?:we are over budget|the total is (?:over budget|too high|over the budget))$/,
 'После will поставь действие. Запросить согласование — ask for approval. Выше бюджета — over budget.'),
 turn('Can we confirm the order?','Можно подтвердить заказ?','Сложи суммы. Назови решение и объясни причину через because.',
 'I will confirm the order because we are within budget.',/^(?:yes )?(?:i|we) will confirm (?:it|the order) because (?:we are|the total is) (?:within|under) (?:the )?budget$/,
 'После will поставь действие. Подтвердить заказ — confirm the order. В пределах бюджета — within budget.')
 ]);
compare('leak-test','Два протокола утечки','Сравни объём утечки за одну минуту до и после ремонта на одном учебном режиме. Предел в карте — 0,5 л за минуту.',
 [['Before repair','До ремонта','L'],['After repair','После ремонта','L']],
 ['How much leaked before the repair?',/^(?:how much (?:oil )?leaked before (?:the )?repair|what was the (?:reading|leakage|volume|amount) before (?:the )?repair|how much was it before (?:the )?repair)$/],
 ['How much leaked after the repair?',/^(?:how much (?:oil )?leaked after (?:the )?repair|what was the (?:reading|leakage|volume|amount) after (?:the )?repair|how much was it after (?:the )?repair)$/],
 [[1.3,0.7],[1.6,0.4]],
 [
 turn('Is the leak within the limit now?','Утечка теперь в допуске?','Скажи, что утечка стала меньше. Через but добавь, в допуске ли она сейчас.',
 'The leak is smaller but it is still above the limit.',/^(?:no )?(?:the leak is smaller|the leak has decreased|it is lower|it dropped) but (?:it|the leak) is (?:still )?(?:above the limit|too high)$/,
 'Начни с The leak is smaller. Выше предела — above the limit. Still означает «всё ещё».'),
 turn('Is the leak within the limit now?','Утечка теперь в допуске?','Скажи, что раньше утечка была слишком большой. Через but добавь, в допуске ли она сейчас.',
 'The leak was too high but it is now within the limit.',/^(?:yes )?(?:the leak|it) was (?:too high|above the limit) but (?:it|the leak) is (?:now )?(?:within|below|under) the limit(?: now)?$/,
 'Для прошлого используй was, для текущего состояния — is. Within the limit означает «в пределах допуска».')
 ]);

// Revised work orders practise politely querying an interrupted message and
// replacing an out-of-date measurement. The final answers depend on the update.
function correction(id,title,brief,opener,label,pairs,summary){
 const branch=repeat=>{
   const k=repeat?1:0;
   return [opener,reading(label,pairs[k][0],false),reading(label,pairs[k][1],true,true),summary[k]];
 };
 tasks.push({id,title,brief,level:'A2',style:'Поправка по рации',branch,turns:branch(false)});
}
const requestRepeat=turn('Can you hear me? I need …','Слышишь меня? Мне нужно…',
 'Сигнал прервался. Попроси повторить сказанное.','Could you repeat that?',clarifyRequest,
 'Для вежливого переспроса используй Could you repeat that? Можно попросить сказать помедленнее — more slowly.');
correction('clamps','Хомуты по рации','В комплекте 20 хомутов. Мастер сверяет заявку со свежей ведомостью. В конце сравни запас с последним числом.',
 requestRepeat,['Order quantity','Количество по заявке','clamps'],[[13,30],[30,13]],[
 turn('Do we have enough?','Нам хватает хомутов?','Назови, сколько есть и сколько нужно. Соедини через but, если не хватает, или через and, если хватает.',
 'We have twenty but we need thirty.',/^(?:no )?(?:we|i) have(?: got)? (?:twenty|20)(?: (?:hose )?clamps)? but we need (?:thirty|30)(?: (?:hose )?clamps)?$/,
 'Twenty — 20. После but повтори we и скажи, сколько нужно — we need. Учитывай поправку по рации.'),
 turn('Do we have enough?','Нам хватает хомутов?','Назови, сколько есть и сколько нужно. Соедини через but, если не хватает, или через and, если хватает.',
 'We have twenty and we need thirteen.',/^(?:yes )?(?:we|i) have(?: got)? (?:twenty|20)(?: (?:hose )?clamps)? and we (?:only )?need (?:thirteen|13)(?: (?:hose )?clamps)?$/,
 'Twenty — 20. После and повтори we и скажи, сколько нужно — we need. Учитывай поправку по рации.')
 ]);
correction('downtime','Изменилось время ожидания','Бригада ждёт запчасть. При ожидании дольше получаса по условиям смены нужно сообщить диспетчеру. Иначе бригада подождёт на базе.',
 turn('There is a delay.','Есть задержка.','Уточни, сколько времени придётся ждать.',
 'How long will we have to wait?',/^(?:how long (?:do we (?:need|have) to wait|will we (?:have to )?wait|is the delay|will (?:it|that) take)|how many minutes (?:do we (?:have|need) to wait|will it take))$/,
 'Продолжительность — how long. В вопросе поставь will перед we. Wait означает «ждать».'),
 ['Waiting time','Время ожидания','min'],[[15,50],[50,15]],[
 turn('What will you do if the new estimate is correct?','Как поступишь, если новый прогноз верен?',
 'Скажи, что сделаешь, если ожидание дольше получаса. Используй if.',
 'If it takes more than thirty minutes, I will call dispatch.',/^(?:if it takes (?:more than|over) (?:thirty|30) (?:minutes|min) (?:we|i) will (?:call|tell|notify) (?:dispatch|the dispatcher)|(?:we|i) will (?:call|tell|notify) (?:dispatch|the dispatcher) if it takes (?:more than|over) (?:thirty|30) (?:minutes|min))$/,
 'Сравни поправку с 30. В условии скажи if it takes more than… Действие — I will call dispatch.'),
 turn('What will you do if the new estimate is correct?','Как поступишь, если новый прогноз верен?',
 'Скажи, что вы подождёте на базе, если ожидание меньше получаса. Используй if.',
 'We will wait at the depot if it takes less than thirty minutes.',/^(?:(?:we|i) will wait at (?:the )?(?:depot|base) if it takes (?:less than|under) (?:thirty|30) (?:minutes|min)|if it takes (?:less than|under) (?:thirty|30) (?:minutes|min) (?:we|i) will wait at (?:the )?(?:depot|base))$/,
 'Сравни поправку с 30. Для условия используй if it takes less than… На базе — at the depot.')
 ]);
correction('gasket','Прокладка из каталога','В учебной ведомости есть две толщины прокладки. В корзине сейчас 1,5 мм, заказ ещё не отправляли. Напарник сверит номер по каталогу. Повтори обе его реплики и сообщи, что теперь в корзине.',
 turn('Both part numbers look similar.','Оба номера похожи.','Попроси проверить номер детали.',
 'Could you check the part number?',/^(?:can|could|will|would) you (?:please )?(?:check|confirm|verify|double check) (?:the |that )?part number$/,
 'Начни с Could you check… Номер детали — part number.'),
 ['Gasket thickness','Толщина прокладки','mm'],[[1.5,1.8],[1.8,1.5]],[
 turn('Have you changed the order?','Ты изменил заказ?',
 'Ты исправил толщину в корзине по последнему сообщению. Напиши через have changed, на какой размер.',
 'I have changed it to one point eight millimetres.',/^(?:yes )?(?:i|we) have changed (?:it|the order|the thickness) to (?:1|one) point (?:8|eight) ?(?:mm|millimet(?:re|er)s)$/,
 'Здесь важен результат. Сначала I have changed it to, затем новое значение с единицей.'),
 turn('Have you changed the order?','Ты изменил заказ?',
 'По последнему сообщению толщина уже соответствует. Через have not changed сообщи, что ты ничего не менял.',
 'I have not changed the order.',/^(?:no )?(?:i|we) have not changed (?:anything|it|the order)$/,
 'Проверь поправку по рации. Для отрицания поставь not между have и changed.')
 ]);
correction('warning','Лампа давления масла','Двигатель безопасно остановили после сигнала. Запуск до решения мастера запрещён. Сверь два показания за один режим, первое помечено как неподтверждённое. Цифры учебные, допуска они не задают.',
 turn('We have a reading now.','У нас есть показание.','Спроси, каким было давление масла.',
 'What was the oil pressure?',/^(?:what was the oil pressure|what oil pressure did (?:you|we) (?:get|see|measure)|what did the oil pressure gauge (?:show|read))$/,
 'Вопрос о состоянии в прошлом. Поставь was перед the oil pressure.'),
 ['Oil pressure','Давление масла','bar'],[[2.8,0.8],[0.8,2.8]],[
 turn('The warning is still on. Have you restarted the engine?','Сигнал ещё горит. Вы снова запустили двигатель?',
 'Подтверди, что вы его не запускали. Объясни через because, что сигнал ещё горит.',
 'We have not restarted it because the warning is still on.',/^(?:no )?(?:we|i) (?:have not restarted|did not restart) (?:it|the engine) because the (?:warning|warning light|light) is (?:still )?on$/,
 'О запрете запуска нужно сказать явно. We have not restarted it. После because назови состояние предупреждения.'),
 turn('The approval is still missing. Have you restarted it?','Разрешения всё ещё нет. Вы снова его запустили?',
 'Скажи, что не запускали двигатель, поскольку разрешения пока нет. Используй because.',
 'We have not restarted the engine because we do not have approval.',/^(?:no )?(?:we|i) (?:have not restarted|did not restart) (?:it|the engine) because (?:we|i) (?:do not have|have not (?:got|received)) (?:approval|permission)(?: yet)?$/,
 'Новое давление само по себе не даёт разрешения. После because скажи, что у вас нет разрешения — we do not have approval.')
 ]);

// Voice is optional. Use only installed English voices, never remote synthesis
// or speech recognition. No recorded bytes or object URLs enter the draft.
function installAudio(panel,turn,mode){
 const $=s=>panel.querySelector(s);
 const play=$('[data-pt-play]'),voice=$('[data-pt-voice]'),line=$('.pt-line');
 const replay=$('[data-pt-replay]');
 const hide=$('[data-pt-hide]'),record=$('[data-pt-record]'),remove=$('[data-pt-delete]');
 const status=$('[data-pt-status]'),audio=$('audio');
 const synth=window.speechSynthesis;
 let current=null,pending=null,live=null,url='',timer,disposed=false;
 const voices=()=>synth?.getVoices().filter(v=>v.localService&&/^en(?:[-_]|$)/i.test(v.lang))||[];
 function stopVoice(){
   if(current){current=null;synth?.cancel()}
 }
 function transcript(show){
   mode.earOnly=line.hidden=!show;
   hide.textContent=show?'На слух':'Показать текст';
 }
 function updateVoices(){
   const ready=!!window.SpeechSynthesisUtterance&&voices().length>0;
   replay.disabled=play.disabled=!ready||!!live||!!pending;
   hide.hidden=!ready;
   if(!ready)transcript(true);
   voice.textContent=ready?'Голос на устройстве':'Нет установленного английского голоса. Читай реплику на экране.';
 }
 function speak(text){
   stopVoice();audio.pause();
   const v=voices()[0];if(!v)return updateVoices();
   const u=current=new SpeechSynthesisUtterance(text);
   u.lang=v.lang;u.voice=v;u.rate=0.83;
   u.onerror=()=>{if(current===u){current=null;transcript(true);voice.textContent='Озвучка недоступна. Прочитай реплику.'}};
   u.onend=()=>{if(current===u)current=null};
   try{synth.speak(u)}catch{u.onerror()}
 }
 play.onclick=()=>speak(turn.line);
 replay.onclick=()=>speak(turn.sample);
 hide.onclick=()=>{transcript(line.hidden);if(line.hidden)speak(turn.line)};
 audio.onplay=stopVoice;
 synth?.addEventListener('voiceschanged',updateVoices);
 updateVoices();
 if(mode.earOnly){transcript(false);speak(turn.line)}

 const enabled=!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
 function controls(){
   const busy=!!pending||!!live;
   record.disabled=!enabled||!!pending;
   record.textContent=pending?'Ожидание доступа…':live?'Остановить запись':url?'Записать заново':'Записать мой голос';
   replay.disabled=play.disabled=busy||!voices().length||!window.SpeechSynthesisUtterance;
   hide.disabled=busy;
   remove.hidden=!url&&!busy;
   remove.textContent=busy?'Отменить':'Удалить запись';
   audio.hidden=!url;
 }
 const release=stream=>stream?.getTracks().forEach(t=>t.stop());
 function stopRecording(){
   clearTimeout(timer);
   if(live){
     const recorder=live;
     if(recorder.state!=='inactive')recorder.stop();
     release(recorder.stream);
   }
 }
 function clear(){
   pending=null;
   stopVoice();
   if(live){live.ondataavailable=live.onstop=live.onerror=null;stopRecording();live=null}
   if(url){
     audio.pause();audio.removeAttribute('src');audio.load();
     URL.revokeObjectURL(url);url='';
   }
   controls();
 }
 remove.onclick=()=>{clear();status.textContent='Запись удалена. Можно продолжить без микрофона.'};
 function unavailable(){
   clear();
   status.textContent='Микрофон недоступен. Произнеси ответ вслух, затем напечатай его. Это не повлияет на зачёт.';
 }
 record.onclick=async()=>{
   if(live){stopRecording();return}
   if(pending||!enabled||disposed)return;
   clear();
   const token=pending={};controls();
   status.textContent='Если браузер запросит доступ, выбери, разрешить ли запись.';
   let stream;
   try{
     stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
     if(token!==pending||disposed||document.hidden){release(stream);if(token===pending)clear();return}
     const rec=live=new MediaRecorder(stream),chunks=[];
     pending=null;
     rec.ondataavailable=e=>{if(live===rec&&e.data?.size)chunks.push(e.data)};
     rec.onerror=()=>{if(live===rec)unavailable()};
     rec.onstop=()=>{
       if(live!==rec)return;
       clearTimeout(timer);release(stream);live=null;
       if(!chunks.length)return unavailable();
       url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||chunks[0].type}));
       audio.src=url;controls();
       status.textContent='Прослушай запись. Все ли слова слышны? При переходе она удалится.';
     };
     rec.start();timer=setTimeout(stopRecording,15000);
     status.textContent='Идёт запись. Через 15 секунд она остановится сама.';controls();
   }catch{
     release(stream);
     if(!disposed&&(pending===token||(stream&&live?.stream===stream)))unavailable();
   }
 };
 controls();
 if(!enabled)unavailable();
 const hidePage=()=>{
   if(document.hidden||!panel.isConnected){
     const hadClip=!!(live||pending||url);
     clear();
     if(hadClip)status.textContent='Запись удалена при выходе с экрана.';
   }
 };
 document.addEventListener('visibilitychange',hidePage);
 window.addEventListener('pagehide',clear);
 return ()=>{
   if(disposed)return;
   disposed=true;clear();
   document.removeEventListener('visibilitychange',hidePage);
   window.removeEventListener('pagehide',clear);
   synth?.removeEventListener('voiceschanged',updateVoices);
 };
}

function coach(text,turn){
 const a=normalize(text);
 if(!a)return 'Сначала напиши ответ по-английски.';
 if(/\b(?:restart(?:ed)?|start(?:ed)?|drive|release the machine|keep working)\b/.test(a)&&
    /\b(?:restart|restarted)\b/i.test(turn.sample)&&!/\b(?:do not|have not|did not|cannot|will not) (?:re)?start/.test(a))
   return 'У тебя получилось сообщение о запуске или разрешении. В этой смене двигатель остановлен, разрешения на пуск нет. Явно скажи, что его не запускали.';
 if(/[а-яё]/i.test(text))return 'Попробуй ответить по-английски. Если трудно, открой подсказку ниже.';
 if(turn.explain)return turn.explain(text);
 if(/\b(?:what (?:the|it)|how hot the|how much (?:the|we)|how long we|which filter you)\b/.test(a))
   return 'В прямом вопросе поставь was, did, will или do перед тем, о ком спрашиваешь. Например, What was the reading?';
 if(/\b(?:what|how) is\b/.test(a)&&/\bwas\b/i.test(turn.sample))
   return 'Речь о прошлом замере. В вопросе о нём выбери was вместо is.';
 if(/\b(?:we|i) have (?:not )?(?:change|restart|record|measure|check|stop)\b/.test(a))
   return 'После have или have not нужен глагол в третьей форме. Например, we have changed it.';
 if(/\b(?:did|did not|will|cannot|can) (?:you )?(?:checked|saw|found|stopped|measured|called|changed|restarted|asked|reported|recorded|waited|took)\b/.test(a))
   return 'После did, will и can глагол нужен в начальной форме. Например, did not check.';
 if(/\b(?:we was|i were|it were|the truck were|the engine were|they was)\b/.test(a))
   return 'Проверь, о ком ты говоришь. В прошлом I was, it was и we were.';
 if(/\b(?:was|were) (?:go|drive|move|work)\b/.test(a))
   return 'Когда описываешь процесс в прошлом, после was или were нужен глагол с окончанием ing.';
 if(/\b(?:the boom|it) is (?:rise|go|move|lift)\b/.test(a))
   return 'Для движения прямо сейчас добавь к действию окончание ing. Например, is moving.';
 if(/\bif (?:the warning|it|the alarm) will\b/.test(a))
   return 'В условии после if достаточно настоящего времени. Оставь will для решения.';
 if(/\b(?:have|has) not (?:measure|check|inspect|test)\b/.test(a))
   return 'После have not нужна третья форма. Например, have not checked.';
 if(/millimetres\.$/.test(turn.sample)&&/\b(?:90|ninety)\b/.test(a))
   return 'Ninety означает девяносто. У напарника слышно окончание teen, это число меньше двадцати.';
 if(/\b(?:i|we) (?:see|stop|replace|change)\b/.test(a)&&/ (?:saw|stopped|replaced) /.test(turn.sample))
   return 'Это уже произошло. Попробуй прошедшее время. У обычных глаголов добавь ed, для see форма особая — saw.';
 if(/you (?:do|does|did) need/.test(a))
   return 'Проверь порядок слов. В вопросе вспомогательный глагол нужен перед you.';
 if(/\b(?:because|so|while|but|if|when|and)\b/i.test(turn.sample)&&
    /\b(?:we|i) (?:report|record|ask|confirm|wait|call|restart|tell|stop)\b/.test(a)&&
    /\b(?:will|reported|recorded|stopped)\b/i.test(turn.sample))
   return 'Сверь время действия. Сделали тогда — stopped, reported. Будущее решение — will и глагол без окончания.';
 if(/\b(?:smaller|lower|faster|hotter|left|right|approval|drop|order|takes|under budget)\b/.test(a)&&
    /\b(?:because|so|but|if|when)\b/i.test(turn.sample)){
   const need=turn.sample.toLowerCase().match(/\b(because|so|but|if|when)\b/)[1];
   if(a.split(' ').includes(need))return 'Связка есть. Проверь, с каким числом и условием она связана. Сравни две последние записи в переговорах, затем сверь форму глагола.';
 }
 if(/bar\.$/.test(turn.sample))return 'Перепроверь значение и единицу. Цифры после десятичной точки читаются по одной. Не заменяй бар на другое обозначение.';
 if(/\b(?:because|so|but|when|if|and)\b/i.test(turn.sample)){
   const need=turn.sample.toLowerCase().match(/\b(because|so|but|when|if|and)\b/)[1];
   if(!a.split(' ').includes(need)){
     const clues={
       because:'После because («потому что») объясни причину.',
       so:'После so («поэтому») назови результат или решение.',
       but:'Поставь but («но») между двумя противоположными фактами.',
       when:'После when («когда») уточни момент или условие.',
       if:'После if («если») назови условие в настоящем времени.',
       and:'Соедини два факта словом and («и»).'
     };
     return clues[need];
   }
 }
 return 'Ответ не совпал с известными формулировками. Сверь смысл с поручением и попробуй проще. Можно открыть разбор.';
}

function render(box,i,api){
 const task=tasks[i],draft=api.draft;
 if(!task)throw RangeError('Нет такого диалога');
 const alternate=Number.isInteger(api.attempts)?api.attempts%2===1:!!api.repeat;
 const route=choice=>task.branch?task.branch(alternate,choice):task.turns;
 const candidates=draft?.id===task.id&&Array.isArray(draft.answers)&&draft.answers.length<=task.turns.length?draft.answers:[];
 let turns=route(typeof candidates[0]==='string'?candidates[0]:'');
 const valid=candidates===draft?.answers&&candidates.every((a,k)=>turns[k].accepts(a));
 const mode={earOnly:false};
 const answers=valid?[...candidates]:[];
 if(!valid)turns=route('');
 let typed=valid&&typeof draft.typed==='string'?draft.typed.slice(0,160):'';
 let dispose=()=>{},closed=false;
 const save=()=>api.save({id:task.id,answers:[...answers],typed});
 const exit=()=>{closed=true;dispose()};
 api.onExit(exit);
 const $=s=>box.querySelector(s);
 const transcript=()=>answers.map((a,k)=>`<li><span lang="en">${esc(turns[k].line)}</span>
  <b lang="en">${esc(a)}</b></li>`).join('');
 function draw(){
   dispose();
   const n=answers.length,t=turns[n]&&{...turns[n]},last=!t;
   box.innerHTML=`<section class="panel pt-talk">
     <div class="pt-caption"><span>${esc(task.level)} · Связь с бригадой</span><span>${last?'Рапорт готов':'Реплика '+(n+1)+' из '+turns.length}</span></div>
     ${task.style?`<div class="pt-scenario">${icon('lang',16)} ${esc(task.style)}${api.repeat?' · Новые показания':''}</div>`:''}
     <p class="pt-context">${esc(task.brief)}</p>
     ${n?`<details class="pt-history" ${last?'open':''}><summary>Переговоры · ${n}</summary><ol>${transcript()}</ol></details>`:''}
     ${last?`<h2>Диалог завершён</h2>
       <p>Теперь попробуй ответить вслух. Спрячь свои реплики, прочитай вопрос напарника и произнеси ответ. Для проверки открывай по одной строчке.</p>
       <button type="button" class="btn pt-recall-btn" data-pt-recall>Скрыть мои ответы</button>
       <p class="pt-subtle">Запись голоса нужна только для самопроверки. Программа не оценивает произношение.</p>
       <button type="button" class="btn primary" data-pt-finish>Завершить диалог ${icon('check',16)}</button>`:`
     <div class="pt-exchange">
     <div class="pt-turn">
     <div class="pt-radio">
       <strong>Напарник</strong>
       <h2 class="pt-line" lang="en">${esc(t.line)}</h2>
       <div class="pt-controls">
         <button type="button" class="btn" data-pt-play>Слушать</button>
         <button type="button" class="btn" data-pt-hide>На слух</button>
         <button type="button" class="btn" data-pt-translate>Перевод</button>
       </div>
       <small role="status" data-pt-voice></small>
       <p data-pt-ru hidden>${esc(t.ru)}</p>
     </div>
     <form class="pt-reply">
       <label><b>Твоя реплика</b><span>${esc(t.goal)}</span>
       <textarea rows="2" maxlength="160" lang="en" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Ответь по-английски">${esc(typed)}</textarea></label>
       <div class="pt-controls">
         <button type="submit" class="btn primary" data-pt-send>Передать ${icon('next',16)}</button>
         <button type="button" class="btn" data-pt-tip>Подсказка</button>
         <button type="button" class="btn" data-pt-example hidden>Показать пример</button>
       </div>
       <p data-pt-hint hidden>${esc(t.tip)}</p>
       <p data-pt-model lang="en" hidden>${esc(t.sample)}</p>
       <div role="status" class="pt-feedback"></div>
     </form>
     </div>
     <section class="pt-recording">
       <b>Репетиция по желанию</b>
       <p>Произнеси ответ вслух. Можно записать до 15 секунд и послушать себя. Запись останется в памяти этой вкладки до следующей реплики, скрытия страницы или удаления.</p>
       <div class="pt-controls">
         <button type="button" class="btn" data-pt-replay hidden>Послушать пример</button>
         <button type="button" class="btn" data-pt-record>Записать мой голос</button>
         <button type="button" class="btn" data-pt-delete hidden>Удалить запись</button>
       </div>
       <audio hidden controls controlslist="nodownload"></audio>
       <small role="status" data-pt-status></small>
     </section>
     </div>
     <p class="pt-subtle">Зачёт идёт за текст. Учитываются знакомые формулировки и сокращения. Микрофон не нужен. Произношение не оценивается.</p>`}
    </section>`;
   if(last){
     const recall=$('[data-pt-recall]'),history=$('.pt-history');
     let practicing=false;
     recall.onclick=()=>{
       practicing=!practicing;
       recall.textContent=practicing?'Показать все ответы':'Скрыть мои ответы';
       history.open=true;
       history.querySelectorAll('li').forEach((row,k)=>{
         const answer=row.querySelector('b');
         answer.hidden=practicing;
         row.querySelector('button')?.remove();
         if(!practicing)return;
         const btn=document.createElement('button');
         btn.className='pt-show';btn.type='button';
         btn.textContent='Сверить ответ '+(k+1);
         btn.onclick=()=>{answer.hidden=!answer.hidden;btn.textContent=(answer.hidden?'Сверить ответ ':'Скрыть ответ ')+(k+1)};
         row.insertBefore(btn,answer);
       });
       history.scrollIntoView({block:'nearest'});
     };
     $('[data-pt-finish]').onclick=()=>{
       if(closed||answers.length!==turns.length)return;
       exit();api.finish('Диалог «'+task.title+'» · '+turns.length+' проверенные реплики на английском.');
     };
     return;
   }
   dispose=installAudio($('.pt-talk'),t,mode);
   const input=$('.pt-reply textarea'),feedback=$('.pt-feedback'),send=$('[data-pt-send]');
   input.oninput=()=>{
     if(closed||!input.isConnected||input.disabled)return;
     typed=input.value.slice(0,160);save();
     feedback.textContent='';feedback.className='pt-feedback';
   };
   input.onkeydown=e=>{
     if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();input.form.requestSubmit()}
   };
   for(const [key,target] of [['translate','ru'],['tip','hint'],['example','model']]){
     const btn=$('[data-pt-'+key+']');
     btn.onclick=()=>{
       if(closed)return;
       api.hint();btn.hidden=true;$('[data-pt-'+target+']').hidden=false;
       if(key==='tip')$('[data-pt-example]').hidden=false;
     };
   }
   input.form.onsubmit=e=>{
     e.preventDefault();
     if(closed||!input.isConnected||input.disabled)return;
     const reply=input.value.trim();
     if(t.clarify&&reply.length<=160&&clarifyRequest.test(normalize(reply))){
       t.line=t.clarify;
       $('.pt-line').textContent=t.line;
       input.value=typed='';save();
       feedback.className='pt-feedback pt-clarified';
       feedback.textContent='Переспрос принят. Напарник диктует по одной цифре. Повтори всё число вместе с единицей.';
       const read=$('[data-pt-play]');
       if(!read.disabled)read.click();
       $('.pt-radio').scrollIntoView({block:'nearest'});input.focus({preventScroll:true});return;
     }
     if(!t.accepts(reply)||reply.length>160){
       feedback.className='pt-feedback pt-error';feedback.textContent=coach(reply,t);
       feedback.scrollIntoView({block:'nearest'});return;
     }
     answers.push(reply);typed='';save();
     if(!n&&task.branch)turns=route(reply);
     if(t.modelFor)t.sample=t.modelFor(reply);
     input.disabled=true;send.hidden=true;
     $('[data-pt-replay]').hidden=false;
     for(const key of ['tip','example','translate'])$('[data-pt-'+key+']').hidden=true;
     feedback.className='pt-feedback pt-ok';
     feedback.innerHTML=`<b>Принято</b><p lang="en">${esc(t.sample)}</p><p>${esc(t.tip)}</p>
       <button class="btn primary" data-pt-next type="button">${n===turns.length-1?'Сверить диалог':'Ответить дальше'} ${icon('next',15)}</button>`;
     $('[data-pt-next]').onclick=()=>{if(closed)return;draw();$('.pt-talk').scrollIntoView({block:'start'})};
     feedback.scrollIntoView({block:'nearest'});
   };
 }
 draw();
}
window.ProModules.talk={tasks,render};
})();
