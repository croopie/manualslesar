(() => {
'use strict';
const {esc, shuffle, route, get, set, icon}=Lab;
const stages=['Строим предложение','Выбираем время','Соединяем мысли'];
// Each row has a labelled model, a contrastive gap, a sentence to build,
// a guided translation and two different prompts reserved for the mixed test.
// The first form is the example. Further forms are also accepted.
const topics=window.a2Units=[];
function unit(id,title,rule,model,caption,mistake,gap,build,write,...transfer){
 const parts=model.split('|').map(s=>s.split('~'));
 const rows=[gap,build,write,...transfer].map(([ru,en,...alts],i)=>({
   id:id+'-'+i, ru, en:en.replace(/[|{}]/g,m=>m==='|'?' ':''),
   pattern:en,alts:i<2?[]:alts,other:i===0?alts:[],topic:id
 }));
 topics.push({id,title,rule,parts,caption,mistake,rows,stage:Math.floor(topics.length/7)});
}
unit('order','Кто делает что',
 'Начни с исполнителя. Затем поставь действие, предмет и место. Перед названием конкретной детали часто стоит the.',
 'I~кто|check~что делаю|the filter~что|in the workshop~где','Я проверяю фильтр в мастерской.',
 'В русском можно начать со слова «фильтр». В обычной английской фразе I check the filter первым идёт тот, кто проверяет.',
 ['Мы осматриваем насос.','{We inspect} the pump.','Inspect we','We the'],
 ['Я проверяю коробку передач в мастерской.','I|check|the gearbox|in the workshop.'],
 ['Мы проверяем масло.','We check the oil.'],
 ['Я проверяю ремень.','I check the belt.','I inspect the belt.'],
 ['Мы осматриваем двигатель.','We inspect the engine.','We check the engine.']);
unit('be','Состояние и место · be',
 'Когда по-русски говорят «масло холодное», в английском нужен глагол. I am, he / she / it is, we / you / they are. Для отрицания добавь not.',
 'The oil~что|is~связка|cold~какое','Масло холодное.',
 'Слово the не влияет на число. The hose is dry, но the hoses are dry. Вопрос о состоянии начинается с Is или Are.',
 ['Шланги мокрые.','The hoses {are} wet.','is','am'],
 ['Фильтр в коробке.','The filter|is|in the box.'],
 ['Двигатель холодный.','The engine is cold.'],
 ['Болты в коробке.','The bolts are in the box.'],
 ['Насос горячий.','The pump is hot.']);
unit('habit','Обычная работа · Present Simple',
 'О привычке или устройстве машины говорим в Present Simple. После he, she, it или одного предмета прибавь к глаголу -s или -es. После I, we, they окончания нет.',
 'The pump~один узел|moves~действие с -s|oil~что','Насос перемещает масло.',
 'Про одного механика говорят he checks, про нескольких — they check. У глагола have особая форма has.',
 ['Он проверяет уровень масла каждый день.','He {checks} the oil level every day.','check','checking'],
 ['Каждое утро мы проверяем двигатель. Начни с We.','We|check|the engine|every morning.'],
 ['Она проверяет тормоза каждый день.','She checks the brakes every day.','Every day she checks the brakes.'],
 ['Он работает в мастерской.','He works in the workshop.','He works in a workshop.'],
 ['Мы проверяем шины каждую неделю.','We check the tires every week.','Every week we check the tires.']);
unit('negative','Отрицание · do not и does not',
 'Если говоришь про действие, используй do not или does not. После does глагол теряет -s. Для состояния хватает is not или are not.',
 'The engine~что|does not~отрицание|start~действие','Двигатель не запускается.',
 'В does not work окончание уже перешло в does. Форма does not works ошибочна. Коротко можно сказать doesn’t work.',
 ['Насос не работает.','The pump does not {work}.','works','working'],
 ['Мы не используем этот домкрат.','We|do not|use|this jack.'],
 ['Двигатель не работает. Используй work.','The engine does not work.'],
 ['Грузовик не заводится.','The truck does not start.','The truck will not start.'],
 ['Мы не используем этот ключ.','We do not use this wrench.','We do not use this key.']);
unit('questions','Вопрос · do, does, is или are',
 'Сначала выбери тип глагола. Для действия ставь Do / Does перед исполнителем, затем начальную форму. Если есть is / are, перенеси это слово в начало.',
 'Does~вопрос|the pump~что|work~действие|well?~как','Насос хорошо работает?',
 'Нужны разные начала. Is the pump hot? — про состояние. Does the pump work? — про действие.',
 ['Фильтр чистый?','{Is} the filter clean?','Does','Do'],
 ['Двигатель заводится?','Does|the engine|start?'],
 ['Насос работает? Используй work.','Does the pump work?'],
 ['Масло чистое?','Is the oil clean?'],
 ['Он проверяет тормоза? Используй Present Simple.','Does he check the brakes?']);
unit('wh','Где, когда и почему',
 'Поставь Where, When, Why или What перед вопросом. Для действия сохрани do или does. Когда спрашиваешь, где находится предмет, подойдёт Where is или Where are.',
 'Where~где|do~вопрос|you~кто|work?~действие','Где ты работаешь?',
 'В Why does it stop? вспомогательный глагол ставят сразу после why. В Where is it? уже есть is.',
 ['Где лежат ключи?','Where {are} the wrenches?','does','is'],
 ['Когда вы проверяете масло?','When|do|you|check|the oil?'],
 ['Где фильтр?','Where is the filter?'],
 ['Почему двигатель останавливается?','Why does the engine stop?'],
 ['Где инструменты?','Where are the tools?']);
unit('can','Простая просьба · can',
 'Can значит «могу» или «можешь». За ним идёт глагол без to. В просьбе поставь Can перед you. Если не можешь, скажи cannot или can’t.',
 'Can~можешь|you~кто|show~действие|me the part?~кому и что','Можешь показать мне деталь?',
 'После can глагол одинаков для всех. He can help и we can help. В просьбе не добавляй do.',
 ['Можешь помочь мне?','Can you {help} me?','to help','helps'],
 ['Я не могу найти течь.','I|cannot|find|the leak.'],
 ['Можешь повторить это?','Can you repeat that?','Can you repeat it?','Can you say that again?','Could you repeat that?'],
 ['Я могу проверить фильтр.','I can check the filter.','I can inspect the filter.'],
 ['Можешь показать мне насос?','Can you show me the pump?','Could you show me the pump?']);

unit('now','Сейчас · Present Continuous',
 'Для действия прямо сейчас выбери am, is или are и добавь -ing к глаголу. Обычно I check, а прямо сейчас I am checking.',
 'I~кто|am checking~делаю сейчас|the hose~что|now~когда','Сейчас я проверяю шланг.',
 'Нельзя потерять am, is или are перед -ing. Обрати внимание на написание running и moving.',
 ['Сейчас они проверяют насос.','They {are checking} the pump now.','checking','is checking'],
 ['Сейчас двигатель работает. Начни с The engine.','The engine|is|running|now.'],
 ['Я сейчас проверяю масло.','I am checking the oil now.','Now I am checking the oil.','I am checking the oil right now.'],
 ['Мы сейчас ждём запчасти.','We are waiting for parts now.','We are waiting for the parts now.','Now we are waiting for parts.'],
 ['Сейчас шланг течёт.','The hose is leaking now.','Now the hose is leaking.','The hose is leaking right now.']);
unit('was','Состояние в прошлом · was и were',
 'Про прошлое состояние I, he, she, it говорим was, а с we, you, they — were. Поменяй местами подлежащее и was или were, чтобы спросить.',
 'The gears~что|were~были|clean~какими|yesterday~когда','Вчера шестерни были чистые.',
 'Сравни The pump is hot now и The pump was hot yesterday. Вопрос Was it hot? уже содержит глагол.',
 ['Вчера масло было холодным.','The oil {was} cold yesterday.','were','did'],
 ['Вчера они были в мастерской. Начни с They.','They|were|in the workshop|yesterday.'],
 ['Шланги были мокрыми.','The hoses were wet.'],
 ['Двигатель был горячим?','Was the engine hot?'],
 ['Вчера мы были здесь.','We were here yesterday.','Yesterday we were here.']);
unit('done','Что произошло · Past Simple',
 'Завершённое действие с указанием времени передаём через Past Simple. Обычно добавляем -ed. Особые формы учим парами — see → saw, hear → heard, find → found.',
 'I~кто|found~что сделал|a leak~что|yesterday~когда','Я вчера обнаружил утечку.',
 'Во фразе I checked the filter слово checked уже указывает на прошлое. Для stop удвой p перед -ed.',
 ['Вчера я услышал шум.','I {heard} a noise yesterday.','hear','heared'],
 ['Мы нашли утечку утром. Начни с We.','We|found|a leak|in the morning.'],
 ['Вчера я проверил насос.','I checked the pump yesterday.','Yesterday I checked the pump.','I inspected the pump yesterday.'],
 ['Вчера я увидел дым.','I saw smoke yesterday.','Yesterday I saw smoke.'],
 ['Утром двигатель остановился.','The engine stopped in the morning.','In the morning the engine stopped.','The engine stopped this morning.','This morning the engine stopped.']);
unit('did','Вопросы о прошлом · did',
 'Вопрос про действие начинается с Did. Для отрицания поставь did not перед действием. В обоих случаях верни глагол в начальную форму.',
 'Did~прошлое|you~кто|see~действие|the leak?~что','Ты видел утечку?',
 'Did you see и I did not see содержат did, поэтому saw в этих фразах уже не подходит.',
 ['Мы не нашли утечку.','We did not {find} the leak.','found','finding'],
 ['Ты проверил фильтр?','Did|you|check|the filter?'],
 ['Я не слышал шума.','I did not hear a noise.','I did not hear any noise.','I heard no noise.'],
 ['Ты видел дым?','Did you see smoke?','Did you see any smoke?','Did you see the smoke?'],
 ['Мы не меняли насос.','We did not change the pump.','We did not replace the pump.']);
unit('ongoing','В процессе · Past Continuous',
 'Если действие шло в конкретный момент в прошлом, поставь was или were и глагол с -ing. Это удобно, чтобы уточнить, что происходило перед поломкой.',
 'The truck~что|was moving~было в движении|slowly~как','Грузовик ехал медленно.',
 'I checked the hose сообщает результат. I was checking the hose описывает процесс в тот момент.',
 ['В девять мы осматривали двигатель. Покажи процесс.','At nine we {were inspecting} the engine.','was inspecting','were inspect'],
 ['Тогда я проверял коробку передач. Начни с I.','I|was|checking|the gearbox|then.'],
 ['В тот момент двигатель работал. Начни с The engine.','The engine was running at that moment.','The engine was running then.','The engine was running at the time.'],
 ['В восемь я проверял масло. Покажи процесс.','I was checking the oil at eight.','At eight I was checking the oil.'],
 ['Они ждали детали. Покажи процесс.','They were waiting for parts.','They were waiting for the parts.']);
unit('future','Решение и план · will и going to',
 'Если решил прямо сейчас или обещаешь, можно сказать I will. Для заранее намеченного плана удобно am / is / are going to. Затем поставь начальную форму глагола.',
 'We~кто|are going to~планируем|check~действие|the clutch~что','Мы собираемся проверить сцепление.',
 'После will нет to. В going to нужно и слово to, и форма be перед going.',
 ['Я сообщу мастеру. Обещаю.','I will {tell} the supervisor.','to tell','told'],
 ['Мы собираемся заказать фильтр.','We|are going to|order|a filter.'],
 ['Я позвоню мастеру. Используй will.','I will call the supervisor.','I will call the foreman.'],
 ['Я проверю отчёт. Используй will.','I will check the report.','I will review the report.'],
 ['Мы собираемся осмотреть двигатель.','We are going to inspect the engine.','We are going to check the engine.']);
unit('result','Результат сейчас · Present Perfect',
 'Чтобы сообщить о результате к этому моменту, попробуй have или has и третью форму глагола. Для check это checked, для find — found, для see — seen.',
 'We~кто|have already found~уже нашли|the fault~что','Мы уже нашли неисправность.',
 'Для точного завершённого времени yesterday используй Past Simple. Если важен результат сейчас, можно сказать I have checked it.',
 ['Он уже проверил насос. Покажи результат сейчас.','He {has} already checked the pump.','have','did'],
 ['Я ещё не видел отчёт.','I|have not|seen|the report|yet.'],
 ['Я уже проверил фильтр. Используй Present Perfect.','I have already checked the filter.','I have checked the filter already.'],
 ['Мы уже нашли утечку. Используй Present Perfect.','We have already found the leak.','We have already found a leak.','We have found the leak already.'],
 ['Она уже проверила масло. Используй Present Perfect.','She has already checked the oil.','She has checked the oil already.']);
unit('and','Добавляем или выбираем · and и or',
 'And добавляет второй предмет или действие. Or предлагает выбрать один вариант. Сначала реши, нужны ли оба предмета.',
 'I need~мне нужны|a wrench~предмет|and~оба|a socket~второй предмет','Мне нужны ключ и торцевая головка.',
 'Если просишь и фильтр, и ремень, скажи and. С or собеседник может решить, что подойдёт что-то одно.',
 ['Нужен ремень или шланг? Выбери что-то одно.','Do you need a belt {or} a hose?','and','because'],
 ['Я проверил масло и фильтр. Начни с масла.','I checked|the oil|and|the filter.'],
 ['Мне нужны перчатки и очки.','I need gloves and safety glasses.','I need gloves and goggles.','I need gloves and glasses.'],
 ['Тебе нужен ключ или отвёртка?','Do you need a wrench or a screwdriver?'],
 ['Мы проверили насос и шланги.','We checked the pump and the hoses.','We checked the pump and hoses.','We inspected the pump and the hoses.']);
unit('but','Контраст · but',
 'Ожидал одно, а получилось другое? Соедини факты с помощью but. Если исполнитель меняется, назови его после but.',
 'The pump runs~первый факт|but~но|the boom does not move~вопреки ожиданию','Насос работает, но стрела не двигается.',
 'Слово but предупреждает о неожиданном втором наблюдении. Оно само по себе не указывает на причину.',
 ['Двигатель горячий, но вентилятор не работает.','The engine is hot, {but} the fan is not running.','or','if'],
 ['Я слышу шум, но не вижу течи.','I hear a noise,|but|I see|no leak.'],
 ['Насос новый, но он не работает.','The pump is new but it does not work.','The pump is new but it is not working.','The pump is new but does not work.'],
 ['Я проверил шланг, но не нашёл течи.','I checked the hose but I did not find a leak.','I checked the hose but did not find a leak.','I checked the hose but found no leak.'],
 ['Фильтр новый, но масло грязное.','The filter is new but the oil is dirty.']);
unit('because','Объясняем причину · because',
 'Сначала сообщи, что произошло. Если причина установлена, добавь because и ответ на «почему». Если причина неизвестна, скажи I do not know why yet.',
 'We stopped~что сделали|because~почему|we saw smoke~причина','Мы остановились, потому что увидели дым.',
 'Вторая часть объясняет первую. После because назови того, кто что-то сделал, или предмет и его состояние.',
 ['Я позвал мастера, потому что увидел утечку.','I called the supervisor {because} I saw a leak.','so','or'],
 ['Мы ждём, потому что нам нужны запчасти. Начни с We are waiting.','We are waiting|because|we need|parts.'],
 ['Я остановился, потому что услышал шум.','I stopped because I heard a noise.','Because I heard a noise I stopped.'],
 ['Мы остановились, потому что увидели утечку.','We stopped because we saw a leak.','Because we saw a leak we stopped.'],
 ['Я позвонил мастеру, потому что двигатель остановился.','I called the supervisor because the engine stopped.','I called the foreman because the engine stopped.']);
unit('so','Следствие · so',
 'Сначала сообщи факт. Поставь so и назови, что из этого вышло. Это та же связь, что с because, но части идут в другом порядке.',
 'We saw smoke~причина|so~поэтому|we stopped~решение','Мы увидели дым, поэтому остановились.',
 'Выбери одну связку. Сравни We stopped because we saw smoke и We saw smoke, so we stopped.',
 ['Фильтр был грязным, поэтому мы заказали новый.','The filter was dirty, {so} we ordered a new one.','because','or'],
 ['Масло было горячим, поэтому мы подождали.','The oil|was hot,|so|we waited.'],
 ['Я услышал шум, поэтому остановился.','I heard a noise so I stopped.'],
 ['Мы увидели дым, поэтому позвонили мастеру.','We saw smoke so we called the supervisor.','We saw smoke so we called the foreman.'],
 ['Ремень был изношен, поэтому мы заказали новый.','The belt was worn so we ordered a new one.','The belt was worn out so we ordered a new one.']);
unit('when','Момент и процесс · when и while',
 'When указывает, в какой момент что-то случилось. While часто вводит фон — действие, которое уже шло. В рассказе о прошлом соединяй was / were + -ing и короткое событие в Past Simple.',
 'I was driving~что происходило|when~когда|I heard a noise~событие','Я ехал, когда услышал шум.',
 'После when сообщи короткое событие. Если начинаешь с While I was driving, добавь, что произошло во время поездки.',
 ['Я осматривал насос, когда пришёл мастер.','I was inspecting the pump {when} the supervisor arrived.','because','so'],
 ['Пока я ждал, мастер позвонил. Начни с While.','While|I was waiting,|the supervisor|called.'],
 ['Я проверял масло, когда ты позвонил.','I was checking the oil when you called.','When you called I was checking the oil.'],
 ['Пока мы ждали, приехал грузовик. Используй while.','While we were waiting the truck arrived.','The truck arrived while we were waiting.'],
 ['Я ехал, когда двигатель остановился. Используй when.','I was driving when the engine stopped.','When the engine stopped I was driving.']);
unit('before','Порядок событий · before и after',
 'Before означает «до того как». After означает «после того как». Проверь хронологию, назвав первое событие. Оно не всегда стоит в начале фразы.',
 'I took a photo~сначала|before~до того как|I left~потом','Я сделал снимок перед уходом.',
 'В We left after he arrived первым приехал он. В We left before he arrived первыми ушли мы.',
 ['Сначала пришёл мастер, потом мы ушли.','We left {after} the supervisor arrived.','before','but'],
 ['Перед уходом я проверил отчёт. Начни с I checked.','I checked|the report|before|I left.'],
 ['Я позвонил тебе после того, как нашёл течь.','I called you after I found the leak.','After I found the leak I called you.','I called you after I found a leak.'],
 ['Мы поговорили перед тем, как он ушёл.','We talked before he left.','Before he left we talked.','We spoke before he left.'],
 ['Я проверил отчёт после того, как ты позвонил.','I checked the report after you called.','After you called I checked the report.']);
unit('if','Условие · if',
 'Для возможного будущего события поставь после if обычное настоящее время. Во второй части назови решение с will. Можно начать с решения.',
 'If~если|I see a leak~возможное условие|I will tell you~решение','Если я увижу утечку, я скажу тебе.',
 'В условии говорим If it stops, хотя речь о будущем. Оставь will для результата. Если событие ожидается наверняка, часто подходит when.',
 ['Если насос остановится, я позвоню мастеру.','If the pump {stops}, I will call the supervisor.','will stop','stop'],
 ['Если мне понадобится помощь, я позвоню тебе. Начни с If.','If|I need help,|I will|call you.'],
 ['Если я найду утечку, я скажу тебе.','If I find a leak I will tell you.','I will tell you if I find a leak.','If I find the leak I will tell you.'],
 ['Если двигатель остановится, я позвоню тебе.','If the engine stops I will call you.','I will call you if the engine stops.'],
 ['Если мне понадобятся запчасти, я скажу тебе.','If I need parts I will tell you.','I will tell you if I need parts.']);

const firstForm=r=>({ru:r.ru,en:r.en});
window.a2Print=topics.map(t=>({id:t.id,title:t.title,rule:t.rule,examples:[
  {en:t.parts.map(pair=>pair[0]).join(' ').replace(/([^?!.])$/,'$1.'),ru:t.caption},
  ...t.rows.slice(1,3).map(firstForm)
]}));
const practice=topics.flatMap(t=>t.rows.slice(0,3));
const tests=topics.flatMap(t=>t.rows.slice(3));
const topic=id=>topics.find(t=>t.id===id);
const empty=()=>({practice:[],passed:[],weak:[],sessions:0,last:0});
function validList(list,items){
  return Array.isArray(list)&&list.length<=items.length&&new Set(list).size===list.length&&list.every(id=>items.some(r=>r.id===id));
}
window.validA2=s=>!!s&&typeof s==='object'&&!Array.isArray(s)&&
  Object.keys(s).every(k=>Object.hasOwn(empty(),k))&&
  validList(s.practice,practice)&&validList(s.passed,tests)&&validList(s.weak,tests)&&
  Number.isSafeInteger(s.sessions)&&s.sessions>=0&&Number.isInteger(s.last)&&s.last>=0&&s.last<=6;
const shortForms={
  "i'm":"i am","he's":"he is","she's":"she is","it's":"it is","where's":"where is",
  "we're":"we are","they're":"they are","you're":"you are","aren't":"are not","isn't":"is not",
  "wasn't":"was not","weren't":"were not","won't":"will not","'ll":"will","can't":"cannot",
  "don't":"do not","doesn't":"does not","didn't":"did not","haven't":"have not","hasn't":"has not",
  'spanner':'wrench','spanners':'wrenches','tyres':'tires','tyre':'tire','8':'eight','9':'nine',
  'motor':'engine','transmission':'gearbox','lorry':'truck','carpark':'parking lot'
};
function tidy(s){
  return s.toLowerCase().replace(/[’‘´]/g,"'").replace(/[!?,.;:"]/g,' ').replace(/\bcan not\b/g,'cannot')
    .replace(/\b(he|she|it)'s (?=(?:already )?(?:found|seen|checked)\b)/g,'$1 has ')
    .replace(/\b(\w+)'ll\b/g,'$1 will').replace(/\b(i|we|you|they)'ve\b/g,'$1 have')
    .replace(/(\d) o' clock\b/g,'$1').replace(/\bo'clock\b/g,'')
    .trim().split(/\s+/).map(w=>Object.hasOwn(shortForms,w)?shortForms[w]:w).join(' ');
}
const correct=(r,value)=>[r.en,...r.alts].some(form=>tidy(form)===tidy(value));
function explain(r,value){
  const v=tidy(value);
  if(!v)return 'Начни с двух опор — кто и что делает. Сравни порядок слов с примером.';
  if(/[а-яё]/i.test(v))return 'Попробуй написать по-английски. Проверь раскладку клавиатуры.';
  if(/\b(did|does|can|will) (?:not )?(?:checked|found|heard|saw|works|runs|starts|stopped|checks|to)\b/.test(v))
    return 'После did, does, can и will нужна начальная форма действия. Например, did not see.';
  if(/\bif (?:i|we|the \w+) will\b/.test(v))return 'Оставь will для решения, после if поставь обычное настоящее время.';
  if(/\bbecause\b/.test(v)&&/\bso\b/.test(v))return 'Причину и следствие в этой фразе связывает одно слово. Оставь because или so и проверь порядок частей.';
  if(/^((i|we|they|he|she|the \w+) (checking|running|waiting|working|moving))\b/.test(v))
    return 'Перед действием с -ing потерялся глагол be. Выбери am, is, are, was или were по времени и исполнителю.';
  if(!r.id.endsWith('-0')&&!r.id.endsWith('-1')){
    const a=v.split(' '), b=tidy(r.en).split(' ');
    const i=b.findIndex((word,j)=>a[j]!==word);
    if(i>=0){
      if(a[i]===b[i+1]&&['a','an','the'].includes(b[i]))return 'В учебном варианте перед названием предмета есть артикль '+b[i]+'. Проверь, идёт ли речь о конкретном предмете.';
      if(a.slice().sort().join(' ')===b.slice().sort().join(' '))return 'Все слова на месте. Проверь порядок, начиная со слова № '+(i+1)+'.';
      return 'Первое отличие от образца на позиции '+(i+1)+'. Сравни с «'+b[i]+'». '+topic(r.topic).mistake;
    }
  }
  return topic(r.topic).mistake;
}
const labels=['Выбери форму','Собери фразу','Напиши сам'];
const ids=(t,data)=>t.rows.slice(0,3).filter(r=>data.practice.includes(r.id)).length;
const link=(id,label,cls='')=>'<a class="btn '+cls+'" href="#a2'+(id?'/'+id:'')+'">'+esc(label)+'</a>';
const button=(action,label,cls='')=>'<button type="button" class="btn '+cls+'" data-a2="'+action+'">'+esc(label)+'</button>';
const strip=html=>'<div class="flow-btns">'+html+'</div>';
const note=msg=>'<p class="a2-meta">'+msg+'</p>';
const example=t=>'<div class="a2-model">'+t.parts.map(([en,ru])=>'<div><small>'+esc(ru)+'</small><b lang="en">'+esc(en)+'</b></div>').join('')+'</div><p>'+esc(t.caption)+'</p>';
function drawFeedback(row,value,ok,exam=false){
  const quote=esc(value)||'Ответ пропущен';
  const mismatch=row.id.endsWith('-0')?'Сравни варианты':row.id.endsWith('-1')?'Проверь порядок':'Отличается от учебных вариантов';
  return '<div class="a2-box '+(ok?'a2-good':'a2-fix')+'" role="status">'+
    (exam?'<h3>'+esc(row.ru)+'</h3>':'')+
    '<strong>'+(ok?'Верно':mismatch)+'</strong>'+
    '<p>Твой ответ — <span lang="en">'+quote+'</span></p>'+
    (!ok?'<p>Образец — <b lang="en">'+esc(row.en)+'</b></p><p>'+esc(explain(row,value))+'</p>':'')+
    (exam?'<p>'+esc(topic(row.topic).rule)+'</p>':'')+
    strip((!ok?button('memo-'+row.id,'В карточки памяти'):'')+(exam?link(row.topic,'К теме') :''))+'</div>';
}
function sample(data){
  // Two different topics per stage, as far as the remaining prompts permit.
  const result=[];
  for(let n=0;n<stages.length;n++){
    const rank=r=>data.weak.includes(r.id)?1:data.passed.includes(r.id)?2:0;
    const pool=shuffle(tests.filter(r=>topic(r.topic).stage===n)).sort((a,b)=>rank(a)-rank(b));
    result.push(pool[0],pool.find(r=>r.topic!==pool[0].topic&&rank(r)===rank(pool[1]))||pool[1]);
  }
  return shuffle(result);
}
window.renderA2=(root,detail='')=>{
  const cached=get('a2',null), data=window.validA2(cached)?cached:empty();
  const t=topic(detail);
  let step=t?Math.max(0,t.rows.slice(0,3).findIndex(r=>!data.practice.includes(r.id))):0;
  let tiles=[],used=[],options=[],typed='',result=null,hint=false;
  let deck=[],answers=[];
  const $=sel=>root.querySelector(sel);
  const show=html=>{root.innerHTML='<div class="a2">'+html+'</div>'};
  const top=()=>root.scrollIntoView({block:'start'});
  const save=()=>set('a2',data);
  const mark=(key,id)=>{if(!data[key].includes(id))data[key].push(id)};
  function overview(){
    const next=topics.find(item=>ids(item,data)<3);
    show('<section class="panel"><div class="a2-bar"><h2>Английский в мастерской</h2><a href="#english" class="text-link">Словарь и база A1</a></div>'+
      '<p>От короткой фразы к рассказу о поломке. В каждой теме выбери форму, собери предложение, затем напиши его по памяти. Для проверки подготовлены другие ситуации.</p>'+
      '<div class="a2-bar"><strong>Тренировка · '+data.practice.length+' / '+practice.length+'</strong><strong>Самостоятельно · '+data.passed.length+' / '+tests.length+'</strong></div>'+
      '<progress max="'+practice.length+'" value="'+data.practice.length+'" aria-label="Пройденные упражнения"></progress>'+
      strip((next?link(next.id,data.practice.length?'Продолжить тренировку':'Начать с порядка слов','primary'):'')+link('mix','Смешанная проверка · 6 фраз',next?'light':'primary'))+
      note((data.sessions?'Последняя проверка — '+data.last+' из 6. Сложных фраз — '+data.weak.length+'. ':'')+'В тренировках можно пользоваться подсказками. Отдельно считаются фразы, которые удалось написать без них хотя бы один раз.')+
      '</section><div class="a2-map">'+stages.map((title,n)=>'<section class="panel"><span class="eyebrow">Ступень '+(n+1)+'</span><h3>'+title+'</h3><div>'+
        topics.filter(item=>item.stage===n).map(item=>'<a href="#a2/'+item.id+'">'+esc(item.title)+'<span>'+ids(item,data)+' / 3</span></a>').join('')+'</div></section>').join('')+'</div>');
  }
  function start(n){
    step=n;used=[];typed='';hint=false;result=null;
    const r=t.rows[n];
    if(n===1){
      tiles=shuffle(r.pattern.replace(/[.?,]/g,'').split('|'));
      if(correct(r,tiles.join(' ')))tiles.reverse();
    }
    if(n===0)options=shuffle([r.pattern.match(/\{([^}]+)\}/)[1],...r.other]);
    draw();
  }
  function editor(){
    return '<label for="a2-write">Ваш вариант на английском</label><input type="text" lang="en" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="230" id="a2-write" value="'+esc(typed)+'">';
  }
  function draw(){
    const pos=topics.indexOf(t), after=topics[pos+1], row=t.rows[step];
    const showTheory=step!==2||hint||result;
    const visible=!result;
    const practiceTools=[
      '<p class="a2-question" lang="en">'+esc(row.pattern.replace(/\{[^}]+\}/,'_____'))+'</p>'+strip(options.map((x,i)=>'<button type="button" class="btn a2-choice" lang="en" aria-pressed="'+(x===typed)+'" data-a2="option-'+i+'">'+esc(x)+'</button>').join('')),
      '<div class="a2-draft">'+(used.length?used.map((ix,i)=>button('remove-'+i,tiles[ix])).join(''):note('Выбирай фрагменты по порядку. Нажми на выбранный фрагмент, чтобы убрать его.'))+'</div>'+
        '<div class="a2-bank">'+strip(tiles.map((x,i)=>'<button type="button" class="btn" data-a2="add-'+i+'" lang="en" '+(used.includes(i)?'disabled':'')+'>'+esc(x)+'</button>').join(''))+'</div>',
      editor()
    ];
    const allowed=step===1?used.length===tiles.length:typed.trim().length>0;
    const explanation='<section class="panel"><p>'+esc(t.rule)+'</p>'+example(t)+'<div class="a2-box"><strong>Обрати внимание</strong><p>'+esc(t.mistake)+'</p></div></section>';
    show('<section class="panel"><div class="a2-bar">'+link('','Все темы')+
      '<select id="a2-topic" aria-label="Тема">'+topics.map((s,i)=>'<option value="'+s.id+'" '+(s===t?'selected':'')+'>'+(i+1)+'. '+esc(s.title)+'</option>').join('')+'</select>'+link('mix','Проверка')+'</div>'+
      '<span class="eyebrow">Ступень '+(t.stage+1)+' · '+stages[t.stage]+' · Тема '+(pos+1)+' из '+topics.length+'</span>'+
      '<h2>'+esc(t.title)+'</h2>'+strip(labels.map((label,i)=>button('step-'+i,(data.practice.includes(t.rows[i].id)?'✓ ':'')+(i+1)+'. '+label,step===i?'primary':'')).join(''))+'</section>'+
      (showTheory?explanation:'')+
      '<section class="panel" id="a2-practice"><span class="eyebrow">Тренировка · '+labels[step]+'</span><h3>'+esc(row.ru)+'</h3>'+
      (visible?practiceTools[step]+
       (hint?'<div class="a2-box"><strong>Опора</strong><p>'+esc(t.rule)+'</p><p>Начало фразы — <b lang="en">'+esc(row.en.split(' ').slice(0,2).join(' '))+'…</b></p></div>':'')+
       strip('<button class="btn primary" data-a2="check" '+(allowed?'':'disabled')+'>Проверить</button>'+(!hint?button('hint','Подсказка'):'')+button('reveal','Разобрать ответ'))+
       note('Тренировка с подсказками. Для самостоятельного зачёта пройди отдельную смешанную проверку.'):
       drawFeedback(row,typed,result.ok)+
       strip((!result.ok?button('retry','Повторить','primary'):'')+(step<2?button('step-'+(step+1),'Дальше',result.ok?'primary':''):after?link(after.id,'Следующая тема','primary'):link('mix','Проверить себя','primary'))+link('','К программе')))+
       '</section>');
    $('#a2-topic').onchange=e=>route('a2',e.target.value);
  }
  function judge(reveal){
    const row=t.rows[step];
    if(step===0&&typed)typed=row.pattern.replace(/\{[^}]+\}/,typed);
    if(step===1)typed=used.map(i=>tiles[i]).join(' ');
    const ok=correct(row,typed);
    result={ok};
    if(ok&&!reveal){mark('practice',row.id);save()}
    draw(); $('#a2-practice').scrollIntoView({block:'nearest'});
  }
  function mixed(){
    const title='<div class="a2-bar"><h2>Проверка без подсказок</h2>'+link('','К программе')+'</div>';
    if(!deck.length)return show('<section class="panel">'+title+'<p>Напиши по две фразы на порядок слов, времена и союзы. Ситуации отличаются от тренировочных. Сначала ответь на все шесть, затем увидишь разбор. Вернуться к предыдущей фразе нельзя.</p>'+
      note('Можно использовать основные сокращения и некоторые синонимы. Регистр и обычная пунктуация не влияют на оценку. Проверка по учебным вариантам может не распознать другой точный перевод. Зачёт сохраняется после шестого ответа. Результат отражает только эти задания. Для оценки уровня важно проверить и устную речь.')+
      strip(button('begin','Начать проверку','primary'))+'</section>');
    if(answers.length===deck.length){
      const count=answers.filter(x=>x.ok).length;
      show('<section class="panel">'+title+'<h3>Совпало с образцами · '+count+' из 6</h3><p>Всего самостоятельно написано '+data.passed.length+' из '+tests.length+' фраз. В следующий раз ты получишь новые задания, пока они есть.</p>'+
        strip(button('begin','Новая проверка','primary')+link('','Выбрать тему'))+'</section>'+
        answers.map((ans,i)=>'<section class="panel">'+drawFeedback(deck[i],ans.value,ans.ok,true)+'</section>').join(''));
      return;
    }
    const row=deck[answers.length];
    show('<section class="panel">'+title+'<span class="eyebrow">Фраза '+(answers.length+1)+' из 6</span>'+
      '<progress max="6" aria-label="Записанные ответы" value="'+answers.length+'"></progress><p class="a2-question">'+esc(row.ru)+'</p>'+editor()+
      strip('<button class="btn primary" data-a2="record" disabled>'+(answers.length===5?'Завершить и разобрать':'Записать и продолжить')+'</button>'+button('skip','Не помню'))+
      note('На этом этапе варианты и образцы скрыты. При выходе до окончания попытки ответы не сохраняются.')+'</section>');
    $('#a2-write').focus({preventScroll:true});
  }
  function record(skip){
    const row=deck[answers.length], value=skip?'':typed.trim();
    if(!row||(!skip&&!value))return;
    answers.push({value,ok:correct(row,value)});typed='';
    if(answers.length===deck.length){
      answers.forEach((a,i)=>{
        const id=deck[i].id;
        if(a.ok){mark('passed',id);data.weak=data.weak.filter(k=>k!==id)}
        else mark('weak',id);
      });
      data.sessions++;data.last=answers.filter(a=>a.ok).length;save();
    }
    mixed();top();
  }
  root.oninput=e=>{
    if(e.target.id!=='a2-write')return;
    typed=e.target.value;
    const submit=$('[data-a2="record"],[data-a2="check"]');
    if(submit)submit.disabled=!typed.trim();
  };
  root.onkeydown=e=>{
    if(e.key==='Enter'&&e.target.id==='a2-write'&&!e.isComposing){e.preventDefault();$('[data-a2="record"],[data-a2="check"]')?.click()}
  };
  root.onclick=e=>{
    const b=e.target.closest('[data-a2]');
    if(!b||b.disabled)return;
    const action=b.dataset.a2, [op,arg]=action.split('-');
    if(op==='memo'){
      const row=[...practice,...tests].find(r=>r.id===action.slice(5));
      if(row)window.Memo?.open({question:'Как сказать по-английски? '+row.ru,answer:row.en+' '+topic(row.topic).rule,context:'Шаг к A2',source:'#a2/'+row.topic});
      return;
    }
    if(op==='begin'){deck=sample(data);answers=[];typed='';mixed();top();return}
    if(op==='record'||op==='skip'){record(op==='skip');return}
    if(!t)return;
    const n=Number(arg);
    switch(op){
      case 'step':start(n);top();break;
      case 'retry':start(step);break;
      case 'hint':hint=true;draw();$('#a2-practice').scrollIntoView({block:'nearest'});break;
      case 'option':typed=options[n];draw();break;
      case 'add':if(!used.includes(n))used.push(n);draw();break;
      case 'remove':used.splice(n,1);draw();break;
      case 'reveal':case 'check':judge(op==='reveal');break;
    }
  };
  if(t)start(step);else if(detail==='mix')mixed();else overview();
};
})();
