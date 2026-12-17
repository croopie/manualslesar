(() => {
'use strict';
const {esc,icon}=Lab;
// Full replies only. Matching fragments could accept the opposite meaning.
function normalize(text){
 return text.toLowerCase().replace(/[’‘]/g,"'").replace(/(\d)[.,](\d)/g,'$1 point $2')
   .replace(/\b(i'm|we're|they're|it's|he's|she's|that's|there's|i'll|we'll|i've|we've)\b/g,
     w=>w.replace(/'(m|re|s|ll|ve)$/,(all,s)=>' '+({m:'am',re:'are',s:'is',ll:'will',ve:'have'})[s]))
   .replace(/\b(can't|can not)\b/g,'cannot').replace(/\bwon't\b/g,'will not')
   .replace(/\b(is|was|are|were|do|does|did|have|has)n't\b/g,'$1 not')
   .replace(/[.?!,;:“”"]/g,' ').replace(/\s+/g,' ').trim()
   .replace(/^(?:yes |no )?please /,'').replace(/ please$/,'');
}
const turn=(line,ru,goal,sample,alternative,tip)=>({line,ru,goal,sample,tip,
 accepts:text=>{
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
 if(/[а-яё]/i.test(text))return 'Попробуй ответить по-английски. Если трудно, открой подсказку ниже.';
 if(/\b(?:did|did not|will|cannot|can) (?:you )?(?:checked|saw|found|stopped|measured|called)\b/.test(a))
   return 'После did, will и can глагол нужен в начальной форме. Например, did not check.';
 if(/\b(?:we was|i were|it were|the truck were)\b/.test(a))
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
 if(/bar\.$/.test(turn.sample))return 'Перепроверь значение и единицу. Цифры после десятичной точки читаются по одной. Не заменяй бар на другое обозначение.';
 if(/\b(?:because|so|but|when)\b/i.test(turn.sample)){
   const need=turn.sample.toLowerCase().match(/\b(because|so|but|when)\b/)[1];
   if(!a.split(' ').includes(need))return 'Проверь связку. В этой реплике нужна '+need+'.';
 }
 return 'Ответ не совпал с известными формулировками. Сверь смысл с поручением и попробуй проще. Можно открыть разбор.';
}

function render(box,i,api){
 const task=tasks[i],draft=api.draft;
 if(!task)throw RangeError('Нет такого диалога');
 const valid=draft?.id===task.id&&Array.isArray(draft.answers)&&draft.answers.length<=task.turns.length&&
   draft.answers.every((a,k)=>typeof a==='string'&&a.length<=160&&task.turns[k].accepts(a));
 const mode={earOnly:false};
 const answers=valid?[...draft.answers]:[];
 let typed=valid&&typeof draft.typed==='string'?draft.typed.slice(0,160):'';
 let dispose=()=>{},closed=false;
 const save=()=>api.save({id:task.id,answers:[...answers],typed});
 const exit=()=>{closed=true;dispose()};
 api.onExit(exit);
 const $=s=>box.querySelector(s);
 const transcript=()=>answers.map((a,k)=>`<li><span lang="en">${esc(task.turns[k].line)}</span>
  <b lang="en">${esc(a)}</b></li>`).join('');
 function draw(){
   dispose();
   const n=answers.length,t=task.turns[n],last=!t;
   box.innerHTML=`<section class="panel pt-talk">
     <div class="pt-caption"><span>${esc(task.level)} · Связь с бригадой</span><span>${last?'Рапорт готов':'Реплика '+(n+1)+' из '+task.turns.length}</span></div>
     <p class="pt-context">${esc(task.brief)}</p>
     ${n?`<details class="pt-history" ${last?'open':''}><summary>Переговоры · ${n}</summary><ol>${transcript()}</ol></details>`:''}
     ${last?`<h2>Диалог завершён</h2>
       <p>Все три ответа проверены по тексту. Теперь произнеси диалог без подсказок.</p>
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
     $('[data-pt-finish]').onclick=()=>{
       if(closed||answers.length!==task.turns.length)return;
       exit();api.finish('Диалог «'+task.title+'» · 3 проверенные реплики на английском.');
     };
     return;
   }
   dispose=installAudio($('.pt-talk'),t,mode);
   const input=$('.pt-reply textarea'),feedback=$('.pt-feedback'),send=$('[data-pt-send]');
   input.oninput=()=>{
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
     if(closed||input.disabled)return;
     const reply=input.value.trim();
     if(!t.accepts(reply)||reply.length>160){
       feedback.className='pt-feedback pt-error';feedback.textContent=coach(reply,t);
       feedback.scrollIntoView({block:'nearest'});return;
     }
     answers.push(reply);typed='';save();
     input.disabled=true;send.hidden=true;
     $('[data-pt-replay]').hidden=false;
     for(const key of ['tip','example','translate'])$('[data-pt-'+key+']').hidden=true;
     feedback.className='pt-feedback pt-ok';
     feedback.innerHTML=`<b>Принято</b><p lang="en">${esc(t.sample)}</p><p>${esc(t.tip)}</p>
       <button class="btn primary" data-pt-next type="button">${n===task.turns.length-1?'Сверить диалог':'Ответить дальше'} ${icon('next',15)}</button>`;
     $('[data-pt-next]').onclick=()=>{if(closed)return;draw();$('.pt-talk').scrollIntoView({block:'start'})};
     feedback.scrollIntoView({block:'nearest'});
   };
 }
 draw();
}
window.ProModules.talk={tasks,render};
})();
