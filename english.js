(() => {
  'use strict';

  // Each gap has its own translation, answer, distractors and explanation.
  // Completed examples double as material for writing and listening.
  const topics = [
    ['I, you, we, they', 'Кто действует?',
      'I — я, you — ты или вы, he — он, she — она, it — это, we — мы, they — они. В английском обычно называют того, кто действует. Про машину говорят it. I всегда пишется с большой буквы.',
      '___ work here.|Я работаю здесь.|I|He|She|Говорим о себе. I означает «я».',
      '___ is a driver.|Она водитель.|She|We|They|Водитель — женщина. Подходит she.',
      '___ are mechanics.|Мы механики.|We|It|I|Я и мои коллеги вместе — we.',
      '___ are outside.|Они на улице.|They|He|It|Речь о нескольких людях. Используем they.'],
    ['am, is, are', 'Кто это и где он?',
      'В русском можно сказать «Я механик». По-английски нужна связка be. У неё три формы в настоящем времени. I am, he / she / it is, you / we / they are.',
      'I ___ a mechanic.|Я механик.|am|is|are|С I употребляем am.',
      'The truck ___ here.|Грузовик здесь.|is|am|are|Один грузовик можно заменить на it. После it ставим is.',
      'The tools ___ clean.|Инструменты чистые.|are|am|is|Несколько инструментов — they. Нужна форма are.'],
    ['a, an, the', 'Один предмет или уже знакомый?',
      'Впервые называем один предмет с a или an. Перед гласным звуком ставим an. Когда оба знают, о каком предмете речь, ставим the. Перед my, this, two артикль не нужен.',
      'I need ___ filter.|Мне нужен один фильтр.|a|an|two|Первый звук в filter — согласный. Берём a.',
      'This is ___ old truck.|Это старый грузовик.|an|a|three|В слове old первый звук гласный.',
      'I have a key. ___ key is small.|У меня есть ключ. Этот ключ маленький.|The|An|Two|При втором упоминании речь о том же ключе.'],
    ['this, that, these, those', 'Один или несколько?',
      'This — этот, that — тот. Для нескольких предметов используем these — эти и those — те. Обычно добавляем к существительному -s, после x, sh, ch часто -es. Один box, два boxes.',
      '___ bolt is new.|Этот болт новый.|This|These|Those|Болт один и находится рядом.',
      '___ boxes are empty.|Эти коробки пустые.|These|This|That|Boxes означает несколько коробок рядом.',
      '___ trucks are blue.|Те грузовики синие.|Those|That|This|Несколько грузовиков вдалеке — those.',
      '___ truck is old.|Тот грузовик старый.|That|These|Those|Указываем на один предмет вдалеке.'],
    ['my, your, his, her, our', 'Чей инструмент?',
      'Перед предметом ставим слово, которое показывает владельца. My — мой, your — ваш, his — его, her — её, our — наш, their — их. Его форма не зависит от рода предмета.',
      'This is ___ toolbox.|Это мой ящик для инструментов.|my|I|me|Перед toolbox нужен ответ на вопрос «чей?».',
      'Where is ___ truck?|Где ваш грузовик?|your|you|yours|Your ставится перед названием предмета.',
      '___ workshop is small.|Наша мастерская маленькая.|Our|We|Us|Our означает «наш» или «наша».',
      'This is ___ helmet.|Это её каска.|her|she|he|Her перед существительным означает «её».'],
    ['have, has', 'Что у нас есть?',
      'I, you, we, they и несколько предметов сочетаются с have. После he, she, it и названия одного предмета ставим has. При переводе часто получается «у кого-то есть».',
      'I ___ a question.|У меня есть вопрос.|have|has|am|После I употребляем have.',
      'The truck ___ six wheels.|У грузовика шесть колёс.|has|have|is|Один грузовик — it. Выбираем has.',
      'We ___ two spare parts.|У нас есть две запасные части.|have|has|are|После we нужна форма have.'],
    ['in, on, under, near', 'Где искать?',
      'In — внутри, on — на поверхности, under — под, near — рядом с. Место обычно идёт после сказуемого, например The key is in the box.',
      'The wrench is ___ the box.|Гаечный ключ в коробке.|in|on|under|Ключ внутри, значит in.',
      'The manual is ___ the table.|Руководство на столе.|on|under|near|Книга лежит на поверхности.',
      'There is oil ___ the engine.|Под двигателем масло.|under|in|on|Масло ниже двигателя, снаружи.',
      'The van is ___ the gate.|Фургон рядом с воротами.|near|in|on|Near не требует дополнительного предлога.'],
    ['there is, there are', 'Что есть на месте?',
      'Чтобы сказать, что где-то что-то есть, начните с there is для одного предмета или вещества и с there are для нескольких. В вопросе is или are ставится первым.',
      'There ___ a leak.|Есть утечка.|is|are|am|Одна утечка — a leak.',
      'There ___ two dents.|Есть две вмятины.|are|is|am|Две вмятины — множественное число.',
      '___ there water in the tank?|В баке есть вода?|Is|Are|Am|Воду здесь не считаем поштучно. Ставим is в начале вопроса.'],
    ['Present Simple', 'Обычные действия',
      'Сначала назовите того, кто действует, потом действие и предмет. После he / she / it в настоящем времени добавьте к глаголу -s или -es. Для I / you / we / they берите обычную форму.',
      'I ___ the oil every day.|Я проверяю масло каждый день.|check|checks|checking|После I не добавляем -s.',
      'He ___ a truck.|Он водит грузовик.|drives|drive|driving|После he нужна форма drives.',
      'The pump ___ well.|Насос работает хорошо.|works|work|working|Один насос — it. Добавляем -s к work.',
      'They ___ at eight.|Они начинают в восемь.|start|starts|starting|После they остаётся начальная форма start.'],
    ['not, do not, does not', 'Что не работает?',
      'После am / is / are добавьте not. Перед обычным глаголом используйте do not для I / you / we / they и does not для he / she / it. После does глагол уже без -s. Короткие формы — don’t и doesn’t.',
      'The engine ___ start.|Двигатель не запускается.|does not|do not|is not|Engine — один двигатель. После does not остаётся start.',
      'I ___ understand.|Я не понимаю.|do not|does not|am not|Отрицаем действие после I с помощью do not.',
      'The tires ___ new.|Шины не новые.|are not|is not|do not|New — признак. Перед ним нужна связка, для нескольких шин это are.'],
    ['where, what, when, how', 'Как задать вопрос?',
      'Where — где, what — что, when — когда, how — как. Затем ставим is / are или помощник do / does, потом того, о ком спрашиваем. Например, Where do you work? — Где вы работаете?',
      '___ is the driver?|Где водитель?|Where|When|How many|Спрашиваем о месте.',
      'What ___ you need?|Что вам нужно?|do|does|are|В вопросе с need и you нужен помощник do.',
      'When ___ the shift start?|Когда начинается смена?|does|do|is|Одна смена — it. Ставим does перед the shift.',
      '___ much oil do we need?|Сколько масла нам нужно?|How|Where|What|How much ставится перед веществом. Для предметов поштучно подходит how many.'],
    ['can, must, please', 'Просьбы и правила',
      'Can — могу, можно. Must — должен, must not — запрещено. Следующий глагол идёт без to. Чтобы попросить, начните с Can you или с самого действия и добавьте please.',
      'Can you ___ me, please?|Можете помочь мне, пожалуйста?|help|helps|to help|После can нужен глагол help без to.',
      'We must ___ here.|Мы должны остановиться здесь.|stop|stops|to stop|После must ставим начальную форму.',
      'Please ___ that again.|Пожалуйста, повторите это ещё раз.|say|says|to say|Просьба начинается с please и глагола.',
      'You ___ enter this area.|В эту зону входить запрещено.|must not|can|must|Must not выражает запрет.'],
    ['Present Continuous', 'Что происходит сейчас?',
      'Для действия прямо сейчас соедините am / is / are с глаголом на -ing. Check → checking, leak → leaking. В конце слова write уберите немую e перед -ing. Получится writing.',
      'I ___ checking the truck.|Я сейчас проверяю грузовик.|am|is|are|С I используем am и форму checking.',
      'The hose is ___ now.|Сейчас шланг протекает.|leaking|leak|leaks|После is для процесса нужна форма на -ing.',
      'They ___ waiting outside.|Они ждут на улице.|are|is|am|They требует are, действие сейчас — waiting.'],
    ['was, were', 'Каким было состояние?',
      'Для прошлого времени замените am и is на was, а are на were. Yesterday — вчера, this morning — сегодня утром, at nine — в девять. Вопрос можно начать с was или were.',
      'The engine ___ cold.|Двигатель был холодным.|was|were|is|Один двигатель и прошлое время требуют was.',
      'The lights ___ off.|Фары были выключены.|were|was|are|Lights — множественное число, в прошлом ставим were.',
      'Where ___ you yesterday?|Где вы были вчера?|were|was|are|После where ставим were, потому что речь о you в прошлом.'],
    ['Past Simple', 'Что случилось?',
      'Для завершённого действия часто добавляют -ed. Check → checked, stop → stopped. Отдельно запомните hear → heard, see → saw, find → found, tell → told. В вопросе с did и после did not берите начальную форму.',
      'I ___ the oil yesterday.|Я проверил масло вчера.|checked|check|checking|Yesterday указывает на прошлое. К check прибавляем -ed.',
      'I ___ a noise.|Я услышал шум.|heard|hear|hearing|Прошедшая форма hear — heard.',
      'We ___ a crack.|Мы нашли трещину.|found|find|finding|Find меняется на found.',
      'The truck did not ___.|Грузовик не остановился.|stop|stopped|stops|Прошлое время уже выражено словом did.'],
    ['when, because, then', 'Как связать события?',
      'When — когда произошло событие. Because — потому что, если причина известна. Then — затем, для следующего шага. Если причина неизвестна, скажите I do not know why. Это означает «Я не знаю почему».',
      'I heard a noise ___ the truck stopped.|Я услышал шум, когда грузовик остановился.|when|where|what|When связывает события по времени.',
      'I stopped ___ I saw smoke.|Я остановился, потому что увидел дым.|because|what|where|Объясняем причину своего решения.',
      '___ I called the supervisor.|Затем я позвонил мастеру.|Then|Where|What|Then вводит следующий шаг.']
  ].map(([title, subtitle, rule, ...lines], index) => ({
    title, subtitle, rule, index,
    tasks: lines.map((line, n) => {
      const [gap, ru, key, wrong1, wrong2, note] = line.split('|');
      return {gap, ru, key, wrong1, wrong2, note, en:gap.replace('___', key), id:index + '-' + n, topic:index};
    })
  }));
  const sentences = topics.flatMap(t => t.tasks);

  const requests = [
    ['Начало смены','Can you start at seven?','Можете начать в семь?','Yes, I can start at seven.','Да, я могу начать в семь.','Can you…? — вопрос о возможности. Для точного времени используйте at.'],
    ['Незнакомая фраза','Please check the delivery note.','Пожалуйста, проверьте накладную.','Can you say that again, please?','Попросите повторить сказанное.','Say that again означает «скажите это ещё раз».'],
    ['Быстрая речь','Do you have the parts list?','У вас есть список деталей?','Please speak more slowly.','Попросите говорить медленнее.','Slowly означает «медленно», more slowly — «медленнее».'],
    ['Номер машины','Which truck is yours?','Какой грузовик ваш?','The red one is mine.','Скажите, что ваш грузовик красный.','One заменяет уже названный truck, mine означает «мой».'],
    ['Инструменты','Where is the wrench?','Где гаечный ключ?','It is in the blue box.','Ответьте, что он в синей коробке.','It заменяет один предмет. In — внутри.'],
    ['Признаки неисправности','What happened to the loader?','Что случилось с погрузчиком?','The engine stopped.','Сообщите, что двигатель остановился.','Happened и stopped обозначают завершённые действия.'],
    ['Время события','When did you see the leak?','Когда вы увидели утечку?','I saw it this morning.','Вы увидели её сегодня утром.','В вопросе после did стоит see, а в ответе — saw.'],
    ['Обстоятельства','How did it happen?','Как это случилось?','I heard a noise when the truck turned.','Вы услышали шум, когда грузовик повернул.','When связывает два события без предположения о причине.'],
    ['Проверка','Did you check the oil?','Вы проверили масло?','Yes, I checked it.','Подтвердите, что проверили масло.','В полном ответе check становится checked.'],
    ['Нужна помощь','Can you do it alone?','Вы можете сделать это один?','No, I need help.','Ответьте, что вам нужна помощь.','Need help — нуждаться в помощи, без артикля.'],
    ['Причина неизвестна','Why did the engine stop?','Почему двигатель остановился?','I do not know yet.','Скажите, что пока не знаете.','Yet в конце отрицания означает «пока» или «ещё».'],
    ['Статус машины','Is the excavator ready?','Экскаватор готов?','No, we are waiting for parts.','Он ещё не готов, вы ждёте детали.','Are waiting — действие сейчас. После wait ставим for перед предметом ожидания.']
  ].map(([context, question, meaning, en, ru, note], i) => ({id:'q'+i, context, question, meaning, en, ru, note}));

  // Keep differences in tense, polarity and the actual observation meaningful.
  // Only allow replacements that are equivalent in this particular conversation.
  const replies = {
    q0:['I can start at seven.', 'Yes, I can.', 'Yes, seven is fine.'],
    q1:['Could you repeat that, please?', 'Please repeat that.', 'Can you repeat that, please?', 'Could you say that again, please?', 'Please say that again.'],
    q2:['Can you speak more slowly, please?', 'Could you speak more slowly, please?', 'Please speak slower.', 'Speak more slowly, please.'],
    q3:['The red truck is mine.', 'Mine is the red one.', 'My truck is red.'],
    q4:['The wrench is in the blue box.', 'In the blue box.'],
    q5:['The motor stopped.', 'The engine has stopped.'],
    q6:['I saw the leak this morning.', 'I noticed it this morning.', 'This morning.'],
    q7:['When the truck turned, I heard a noise.', 'I heard a noise as the truck turned.'],
    q8:['Yes, I did.', 'Yes, I checked the oil.', 'I checked the oil.'],
    q9:['No, I need some help.', 'I need help.', 'I need some help.'],
    q10:['I am not sure yet.', 'I do not know why yet.', 'I do not know yet why it stopped.'],
    q11:['No, we are still waiting for parts.', 'It is not ready. We are waiting for parts.', 'No, we are waiting for the parts.']
  };

  const reports = [
    ['Грузовик · шум','Двигатель остановился.|The engine stopped.|The motor stopped.|The engine has stopped.',
      'Это случилось утром.|It happened in the morning.|This happened in the morning.',
      'Я услышал шум, когда грузовик повернул.|I heard a noise when the truck turned.|When the truck turned, I heard a noise.',
      'Я проверил уровень масла.|I checked the oil level.|I checked the level of the oil.'],
    ['Экскаватор · утечка','Я увидел утечку.|I saw a leak.|I noticed a leak.',
      'Это случилось сегодня утром.|It happened this morning.|This happened this morning.',
      'Экскаватор стоял у ворот.|The excavator was near the gate.|The excavator was by the gate.',
      'Я проверил шланг.|I checked the hose.|I inspected the hose.'],
    ['Погрузчик · дым','Я увидел дым.|I saw smoke.|I noticed smoke.',
      'Это случилось в девять.|It happened at nine.|It happened at 9.|It happened at nine o’clock.',
      'Погрузчик ехал медленно.|The loader was moving slowly.|The loader moved slowly.',
      'Я проверил индикаторы.|I checked the warning lights.|I checked the indicators.|I checked the lights.'],
    ['Самосвал · шина','Шина была спущена.|The tire was flat.|A tire was flat.',
      'Я заметил это вчера.|I noticed it yesterday.|I saw it yesterday.',
      'Самосвал был на стоянке.|The dump truck was in the parking lot.|The dump truck was in the car park.',
      'Я проверил давление.|I checked the pressure.|I checked the tire pressure.'],
    ['Фургон · запуск','Фургон не завёлся.|The van did not start.|The van would not start.|The van failed to start.',
      'Это случилось в понедельник.|It happened on Monday.|This happened on Monday.',
      'Я повернул ключ, но ничего не произошло.|I turned the key but nothing happened.',
      'Я проверил аккумулятор.|I checked the battery.|I inspected the battery.'],
    ['Трактор · звук','Я услышал странный звук.|I heard a strange sound.|I heard a strange noise.',
      'Это случилось после обеда.|It happened after lunch.|This happened after lunch.',
      'Трактор ехал назад.|The tractor was reversing.|The tractor was moving backwards.|The tractor was backing up.',
      'Я проверил колёса.|I checked the wheels.|I inspected the wheels.'],
    ['Прицеп · свет','Задние фонари не работали.|The rear lights did not work.|The tail lights did not work.|The rear lights were not working.',
      'Я заметил это ночью.|I noticed it at night.|I saw it at night.',
      'Прицеп был во дворе.|The trailer was in the yard.',
      'Я проверил кабель.|I checked the cable.|I inspected the cable.'],
    ['Грузовик · стекло','Я нашёл трещину.|I found a crack.|I saw a crack.',
      'Я увидел её перед сменой.|I saw it before the shift.|I saw it before my shift.',
      'Трещина была на лобовом стекле.|The crack was on the windshield.|The crack was in the windshield.',
      'Я проверил стекло.|I checked the glass.|I inspected the glass.|I checked the windshield.']
  ].map(([title,...rows],i) => ({title,id:'r'+i,lines:rows.map(row => row.split('|'))}));
  const responses = [
    'Да, я могу начать в семь.', 'Можете повторить, пожалуйста?', 'Пожалуйста, говорите медленнее.',
    'Красный — мой.', 'Он в синей коробке.', 'Двигатель остановился.',
    'Я увидел её сегодня утром.', 'Я услышал шум, когда грузовик повернул.', 'Да, я проверил его.',
    'Нет, мне нужна помощь.', 'Пока не знаю.', 'Нет, мы ждём детали.'
  ];
  window.englishPrint = {
    topics:topics.map(({title,rule,tasks})=>({title,rule,examples:tasks.map(({en,ru})=>({en,ru}))})),
    reports:reports.map(({title,lines})=>({title,en:lines.map(row=>row[1]).join(' '),ru:lines.map(row=>row[0]).join(' ')})),
    dialogs:requests.map((q,i)=>({en:'— '+q.question+' — '+q.en,ru:'— '+q.meaning+' — '+responses[i]}))
  };
  const reportLabels = ['Что произошло?', 'Когда?', 'Как это произошло или что было вокруг?', 'Что вы проверили?'];
  const reportHints = ['Начните с предмета и действия в прошлом или с I saw / I heard.', 'Укажите время. At — точный час, on — день недели. Перед yesterday и this morning предлог не нужен.', 'Опишите только то, что заметили. Was / were передаёт состояние, when связывает события.', 'Начните с I checked и добавьте предмет проверки.'];
  const normalize = str => String(str).toLowerCase().trim().replace(/[’‘]/g,"'")
    .replace(/\b(did|do|does|was|were|is|are|would|should|could|must)n't\b/g,'$1 not')
    .replace(/\b(can't|cannot)\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/\bi'm\b/g,'i am')
    .replace(/\b(you|we|they)'re\b/g,'$1 are').replace(/\b(it|she|he|that|there)'s\b/g,'$1 is')
    .replace(/\btyres?\b/g,word=>word.replace('y','i')).replace(/\bwindscreen\b/g,'windshield')
    .replace(/\b(litre|metre|centimetre|millimetre|kilometre)(s?)\b/g,(_,word,s)=>word.slice(0,-2)+'er'+s)
    .replace(/\bspanner(s?)\b/g,'wrench$1').replace(/\blorry\b/g,'truck').replace(/\blorries\b/g,'trucks')
    .replace(/[.,?!“”"]+/g,' ').replace(/\s+/g,' ').trim();
  const same = (a,b) => normalize(a)===normalize(b);
  const numbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w,i)=>{numbers[(i+2)*10]=w;});
  // Equivalences apply to sentences. A number card still tests the English spelling.
  function sentence(text) {
    return normalize(text)
      .replace(/\b(at|it is) 0?([1-9]|1[0-2]):00\b/g,'$1 $2')
      .replace(/\b(at|it is) 0([1-9])\b/g,'$1 $2')
      .replace(/\b(\d+)\b/g,(v)=>numbers[v]||v)
      .replace(/\b(at|it is) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) o'clock\b/g,'$1 $2')
      .replace(/\b(a|one) hundred\b/g,'100').replace(/\b(a|one) thousand\b/g,'1000')
      .replace(/\bkilometers (per|an) hour\b/g,'km/h').replace(/\bforty bars\b/g,'forty bar');
  }
  const equivalent=(a,b)=>sentence(a)===sentence(b);
  const day = 86400000;
  const gaps = [1,3,7,14];
  const speaker = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg>';
  const modes = {dictionary:'Словарь', cards:'Карточки', grammar:'Грамматика', phrases:'Предложения', listen:'На слух', requests:'Диалоги', reports:'Отчёты'};
  let cancelLast = () => {};
  window.renderEnglish = function(root, start) {
    cancelLast();
    const {get,set,esc,shuffle} = window.Lab;
    const vocabulary = window.vocabulary || [];
    const categories = [...new Set(vocabulary.map(w=>w.group))];
    const groups = categories.map((group,i)=>({
      title:group,
      tasks:vocabulary.filter(w=>w.group===group).map(w=>({
        id:'v-'+w.en, en:w.example, ru:w.translation, topic:topics.length+i,
        note:'Слово в примере — '+esc(w.en)+' ('+esc(w.ru)+').'
      }))
    }));
    const exerciseSets = [...topics,...groups];
    // Legacy requests/reports include guided practice. Do not infer independent passes from them.
    const data = Object.assign({cards:{},grammar:{},build:{},write:{},listen:{},read:{},reports:{},requests:{},
      requestChoice:{},requestWrite:{},reportSolo:{},assistedUntil:{},correct:0,attempts:0,stars:{}},get('english',{}));
    const save = ()=>set('english',data);
    const helpDelay=10*60*1000;
    const assisted=id=>data.assistedUntil[id]>Date.now();
    function recordHelp(id) {
      data.assistedUntil[id]=Date.now()+helpDelay;
      save();
    }
    function helpMessage(id) {
      const time=new Date(data.assistedUntil[id]).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
      return 'Тренировка с помощью. Для самостоятельного зачёта начните новую попытку после '+time+'.';
    }
    const count = obj=>Object.keys(obj).length;
    const mastered = ()=>Object.values(data.cards).filter(c=>c.level>=4).length;
    const due = w=>data.cards[w.en] && data.cards[w.en].due <= Date.now();
    const mix = arr=>shuffle([...arr]);
    let mode=Object.hasOwn(modes,start)?start:'dictionary';
    let group='', stars=false, needle='', page=0, card=null, cardPhase='', outcome=null, selectedTopic=-1, grammarIndex=0, earlyIndex=0;
    let practice='build', topicFilter=-1, item=null, pool=[], chosen=[], hints=0, answered=null, typed='', slow=false;
    let requestWriting=false, currentReport=0, reportText=[], reportCheck=[], reportHint=[], reportShown=false;
    let reportAssisted=false, exerciseAssisted=false;
    let utterance=null, timer=null, played=false, reading=false, speechFailure='';
    const synth = window.speechSynthesis;
    const supportsSpeech = Boolean(synth && window.SpeechSynthesisUtterance && synth.speak);
    const voices = ()=>supportsSpeech && synth.getVoices ? synth.getVoices() : [];
    const englishVoices = ()=>voices().filter(v=>/^en(-|_|$)/i.test(v.lang));
    const canSpeak = ()=>supportsSpeech && (!voices().length || englishVoices().length>0);
    function silence() {
      clearTimeout(timer);
      if(utterance) { utterance=null; synth.cancel(); }
    }
    cancelLast = silence;
    function speak(text, speed, done) {
      silence();
      if(!canSpeak()) {done(false); return;}
      try {
        const u = new SpeechSynthesisUtterance(text);
        utterance=u;
        const options=englishVoices();
        const voice = options.find(v=>v.localService && /^en-US/i.test(v.lang)) || options.find(v=>v.localService) || options[0];
        if(voice) u.voice=voice;
        u.lang=voice?.lang || 'en-US'; u.rate=speed;
        const finish=ok=>{
          if(utterance!==u)return;
          utterance=null; clearTimeout(timer);
          if(!ok)synth.cancel();
          if(root.contains(lab))done(ok);
        };
        u.onend=()=>finish(true);
        u.onerror=()=>finish(false);
        timer=setTimeout(()=>finish(false),18000);
        synth.speak(u);
      } catch {silence();done(false);}
    }
    root.innerHTML='<div class="en-lab"></div>';
    const lab=root.firstElementChild;
    const $ = selector=>lab.querySelector(selector);
    const btn=(act,label,kind='',extra='')=>'<button type="button" class="btn '+kind+'" data-en="'+act+'" '+extra+'>'+label+'</button>';
    const sound = (phrase, label='')=>btn('sound',speaker+(label?' '+label:''),'en-sound','data-say="'+esc(phrase)+'" aria-label="Прослушать по-английски" title="Прослушать по-английски"');
    const title=(heading,caption)=>'<div class="en-title"><h2>'+heading+'</h2><span>'+caption+'</span></div>';
    const note = msg=>'<p class="en-note">'+msg+'</p>';
    const english = value=>'<span lang="en">'+esc(value)+'</span>';
    const memo=(question,answer)=>window.Memo?.open
      ?btn('memo','В повторение','en-memo','data-question="'+esc(question)+'" data-answer="'+esc(answer)+'"')
      :'';
    const field = (placeholder='Напишите по-английски')=>'<input class="en-input" type="text" lang="en" aria-label="'+placeholder+'" placeholder="'+placeholder+'" autocapitalize="none" autocomplete="off" spellcheck="false" data-en-entry value="'+esc(typed)+'">';
    const pick=(attr,pairs,chosen,label)=>'<select aria-label="'+label+'" data-pick="'+attr+'">'+pairs.map(([i,name])=>'<option value="'+esc(String(i))+'" '+(String(i)===String(chosen)?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>';
    const wordSet=()=>vocabulary.filter(w=>(!group||w.group===group)&&(!stars||data.stars[w.en])&&
      (w.en+' '+w.ru).toLowerCase().includes(needle.toLowerCase().trim()));
    const filters=()=>pick('group',[['','Все темы'],...categories.map(c=>[c,c])],group,'Тема словаря')+btn('stars',(stars?'★':'☆')+' Избранное · '+count(data.stars),stars?'en-active':'','aria-pressed="'+stars+'"');
    const empty=()=>'<div class="panel en-empty"><h3>Слов по этому фильтру нет</h3>'+btn('clear','Показать все слова')+'</div>';
    function header(){
      const n=vocabulary.filter(due).length;
      return '<nav aria-label="Режим английского" class="tabs en-tabs">'+Object.entries(modes).map(([id,label])=>'<button data-en="mode" data-id="'+id+'" '+(mode===id?'class="active" aria-current="page"':'')+'>'+label+'</button>').join('')+'</nav>'+
        '<div class="en-summary"><span>Закреплено <b>'+mastered()+' из '+vocabulary.length+'</b></span><span>К повторению <b>'+n+'</b></span><span>Верно <b>'+data.correct+' из '+data.attempts+'</b></span><a class="en-bridge" href="#a2">Шаг к A2 · времена и союзы</a></div>'+
        '<div class="en-alert" role="status"></div>';
    }
    function log(ok,key,id) {
      data.attempts++;
      if(ok){ data.correct++; if(key)data[key][id]=true; }
      save();
    }
    function open(next) {
      silence(); mode=next; item=null; answered=null; card=null; outcome=null; speechFailure='';
      if(mode==='cards') nextCard();
      if(['phrases','listen','requests'].includes(mode))nextExercise();
      if(mode==='reports'){
        currentReport=Math.max(0,reports.findIndex(x=>!data.reportSolo[x.id]));
        resetReport();
      }
      draw();
    }
    function draw(focus=false){
      const views={dictionary:dictionaryView,cards:cardView,grammar:grammarView,phrases:exerciseView,listen:exerciseView,requests:exerciseView,reports:reportView};
      lab.innerHTML=header()+views[mode]();
      if(focus) $('[data-en-entry]')?.focus({preventScroll:true});
    }
    function dictionaryView(){
      return '<section class="panel en-section">'+title('Слова и примеры',vocabulary.length+' слов и выражений')+
        '<div class="en-tools"><input class="en-search" aria-label="Найти слово" type="search" placeholder="Поиск на русском или английском" value="'+esc(needle)+'">'+filters()+'</div>'+
        '<div class="en-results">'+results()+'</div></section>';
    }
    function results() {
      const words=wordSet();
      const size=10, pages=Math.ceil(words.length/size);
      page=Math.min(page,Math.max(0,pages-1));
      if(!words.length)return empty();
      return '<div class="en-title en-caption"><span>Найдено '+words.length+' · '+(page*size+1)+'–'+Math.min(words.length,(page+1)*size)+'</span><div class="en-row">'+
        (group?btn('word-phrases','Фразы по теме'):'')+btn('mode','Учить '+(needle?'найденное':stars?'избранное':group?'тему':'слова'),'primary','data-id="cards"')+'</div></div>'+
        words.slice(page*size,(page+1)*size).map(w=>{
          const idx=vocabulary.indexOf(w), star=!!data.stars[w.en];
          return '<article class="en-word"><div class="en-pair">'+sound(w.en)+'<div><strong>'+english(w.en)+'</strong><div>'+esc(w.ru)+'</div><small>'+esc(w.group)+'</small></div></div>'+
            '<div class="en-pair">'+sound(w.example)+'<div>'+english(w.example)+'<div class="muted">'+esc(w.translation)+'</div></div></div>'+
            '<div class="en-row">'+btn('star',star?'★':'☆','en-star'+(star?' en-on':''),'aria-pressed="'+star+'" aria-label="'+(star?'Убрать из избранного':'В избранное')+'" data-id="'+idx+'"')+
            btn('one','Учить','','data-id="'+idx+'"')+'</div></article>';
        }).join('')+'<div class="en-pager">'+btn('prev-page','Назад','',page?'':'disabled')+'<span>'+(page+1)+' / '+pages+'</span>'+btn('next-page','Далее','',page+1<pages?'':'disabled')+'</div>';
    }
    function nextCard(w) {
      const words=wordSet(), ready=words.filter(due).sort((a,b)=>data.cards[a.en].due-data.cards[b.en].due);
      card=w||ready[0]||words.find(x=>!data.cards[x.en]);
      outcome=null; hints=0; typed='';
      cardPhase=card && data.cards[card.en]?'recall':'study';
    }
    function cardView(){
      const words=wordSet();
      const top='<div class="en-tools">'+filters()+(needle?btn('clear-search','Сбросить поиск «'+esc(needle)+'»'):'')+'</div>';
      if(!words.length)return top+empty();
      const scheduled=words.filter(w=>data.cards[w.en]).sort((a,b)=>data.cards[a.en].due-data.cards[b.en].due);
      const head=top+'<section class="panel en-section">'+title('Карточки',scheduled.length+' из '+words.length+' начато · '+words.filter(due).length+' к повторению');
      const end='</section>'+note('После верного ответа повторите слово через 1, 3, 7 и 14 дней. Четыре успешных ответа закрепляют слово. После ошибки оно вернётся через 10 минут. Досрочная практика не меняет расписание.');
      if(!card) return head+'<div class="en-empty"><h3>На сегодня всё</h3><p>Ближайшее повторение — '+new Date(data.cards[scheduled[0].en].due).toLocaleString('ru-RU',{dateStyle:'long',timeStyle:'short'})+'</p>'+btn('early','Повторить досрочно')+'</div>'+end;
      const w=card, rec=data.cards[w.en], study=cardPhase==='study';
      const example='<div class="en-example"><div class="en-row">'+sound(w.example)+english(w.example)+'</div><div class="muted">'+esc(w.translation)+'</div></div>';
      return head+'<div class="en-flash"><span class="eyebrow">'+esc(w.group)+' · '+(study?'Новое слово':'Шаг '+Math.min(4,(rec?.level||0)+1)+' из 4')+'</span>'+
        '<h3>'+(study?english(w.en):esc(w.ru))+'</h3>'+
        (study?'<div>'+esc(w.ru)+'</div>'+sound(w.en,'Послушать')+example+btn('recall','Проверить себя','primary'):
          outcome?feedback(outcome.ok,outcome.msg,w.en,w.ru)+example+btn('next-card','Следующее слово','primary'):
          '<p class="muted">Вспомните слово или выражение на английском.</p>'+field()+
          (hints?note('Подсказка — '+esc(clue(w.en))):'')+'<div class="en-row">'+btn('test-card','Проверить','primary')+btn('hint','Подсказка')+btn('show-card','Показать ответ')+'</div>')+
        '</div>'+end;
    }
    function checkCard(reveal){
      if(!card||outcome)return;
      if(!reveal && !validEntry())return;
      const ok=!reveal && same(card.en,typed);
      const old=data.cards[card.en], early=old&&!due(card);
      const level=!ok?0:hints?(old?.level||0):Math.min(4,(old?.level||0)+1);
      const wait=ok&&!hints?day*gaps[level-1]:helpDelay;
      if(!early)data.cards[card.en]={level,due:Date.now()+wait};
      outcome={ok,msg:(ok?'':reveal?'Посмотрите на образец. ':difference(typed,card.en)+' ')+(early?'Досрочная практика. Расписание сохранено.':ok&&hints?'С подсказкой. Уровень сохранён. Повторите без помощи через 10 минут.':ok?'Следующее повторение через '+gaps[level-1]+' дн.':'Повторим через 10 минут.')};
      log(ok); draw();
    }
    function difference(guess,key) {
      const words=normalize(key).split(' '), provided=normalize(guess).split(' ');
      const pos=words.findIndex((word,i)=>word!==provided[i]);
      if(pos===-1)return 'После последнего слова есть лишний текст.';
      return 'Сверьте с образцом слово № '+(pos+1)+' — «'+esc(words[pos])+'».';
    }
    function clue(str) {return str.replace(/[A-Za-z]+/g,s=>s[0]+'·'.repeat(s.length-1));}
    function validEntry() {
      if(normalize(typed))return true;
      $('.en-alert').textContent='Сначала введите ответ или откройте образец.';
      $('[data-en-entry]')?.focus();return false;
    }
    function feedback(ok,msg,phrase,question){
      return '<div class="en-feedback '+(ok?'en-good':'en-review')+'" role="status"><strong>'+(ok?'Верно':'Разберём ответ')+'</strong>'+
        (phrase?'<div class="en-row">'+english(phrase)+sound(phrase)+'</div>':'')+'<div>'+msg+'</div>'+(!ok&&question?memo(question,phrase):'')+'</div>';
    }

    function grammarView(){
      if(selectedTopic===-1) {
        return title('От первой фразы до рассказа',count(data.grammar)+' из '+sentences.length+' заданий решено')+
          '<div class="en-grid">'+topics.map(t=>{
            const done=t.tasks.filter(x=>data.grammar[x.id]).length;
            return '<button class="panel en-topic" data-en="topic" data-id="'+t.index+'"><span class="en-number">'+String(t.index+1).padStart(2,'0')+'</span>'+
              '<span><strong lang="en">'+t.title+'</strong><small>'+t.subtitle+'</small></span><span class="en-score '+(done===t.tasks.length?'en-complete':'')+'">'+done+'/'+t.tasks.length+'</span></button>';
          }).join('')+'</div>';
      }
      const t=topics[selectedTopic], q=t.tasks[grammarIndex];
      return '<div class="en-actions">'+btn('all-topics','Все темы')+'<span>Тема '+(t.index+1)+' из '+topics.length+'</span></div>'+
        '<section class="panel en-section">'+title(t.title,t.subtitle)+'<p class="en-rule">'+t.rule+'</p>'+
        '<div class="en-row en-steps">'+t.tasks.map((x,i)=>btn('grammar-step',(data.grammar[x.id]?'✓ ':'')+(i+1),grammarIndex===i?'en-active':'','data-id="'+i+'" aria-label="Задание '+(i+1)+'"')).join('')+'</div>'+
        '<h3 class="en-prompt">'+english(q.gap)+'</h3><p>'+q.ru+'</p>'+
        (!answered?'<div class="en-row">'+mix([q.key,q.wrong1,q.wrong2]).map(s=>btn('gap',english(s),'en-choice','data-value="'+esc(s)+'"')).join('')+'</div>':
          feedback(answered.ok,(answered.ok?'':'Ваш вариант — '+english(answered.value)+'. ')+q.note,q.en,q.ru+' · '+q.gap)+
          '<div class="en-row">'+(!answered.ok?btn('retry-grammar','Ещё раз'):'')+
          btn('next-gap',grammarIndex<t.tasks.length-1?'Далее':t.index<topics.length-1?'Следующая тема':'К темам','primary')+
          btn('topic-phrases','Составить фразы')+'</div>')+'</section>';
    }
    function switchTopic(n,i=0){
      selectedTopic=n<topics.length?n:-1; grammarIndex=i;answered=null;draw();
    }

    function practiceKey(){
      if(mode==='requests')return requestWriting?'requestWrite':'requestChoice';
      if(mode==='listen')return reading?'read':'listen';
      return practice;
    }
    function exercises(){
      if(mode==='requests')return requests;
      return topicFilter<0?sentences:exerciseSets[topicFilter].tasks;
    }
    function nextExercise(retry=false) {
      silence(); played=false; reading=mode==='listen'&&(!canSpeak()||!!speechFailure);
      const list=exercises(), status=data[practiceKey()];
      if(!retry || !item){
        const i=list.indexOf(item);
        const sequence=[...list.slice(i+1),...list.slice(0,i+1)];
        item=sequence.find(x=>!status[x.id] && x!==item)||sequence[0];
      }
      typed=''; hints=0; answered=null; chosen=[];
      exerciseAssisted=(practiceKey()==='requestWrite'||practiceKey()==='write')&&assisted(item.id);
      if(mode==='phrases'&&practice==='build') {
        const words=item.en.replace(/[.?!,]/g,'').split(' ');
        pool=mix(words);
        if(pool.join(' ')===words.join(' '))pool.push(pool.shift());
      } else if(mode==='listen'||mode==='requests'){
        const bank=mode==='requests'?requests:sentences;
        const group=mode==='requests'?bank:exerciseSets[item.topic].tasks;
        const others=mix(group.filter(x=>x!==item));
        while(others.length<3)others.push(mix(bank.filter(x=>x!==item&&!others.includes(x)))[0]);
        pool=mix([item,...others.slice(0,3)]);
      }
    }
    function buildView(){
      const chip=(n,act,used)=>btn(act,english(pool[n]),'en-chip','data-id="'+n+'" '+(used?'disabled':''));
      return '<p class="muted">Выберите слова по порядку. Нажмите слово в ответе, чтобы вернуть его.</p>'+
        '<div class="en-chosen" aria-label="Ваш ответ">'+(chosen.length?chosen.map(n=>chip(n,'undo',false)).join(''):'Ваше предложение')+'</div>'+
        '<div class="en-row">'+pool.map((w,n)=>chip(n,'place',chosen.includes(n))).join('')+'</div>';
    }
    function listenView(){
      const warning = speechFailure||'Браузер не предоставил английский голос.';
      if(reading)return note(esc(warning)+' Это упражнение засчитается только как чтение.')+
        '<div class="en-row"><h3 class="en-prompt">'+english(item.en)+'</h3>'+btn('retry-sound','Проверить звук')+'</div>';
      return '<div class="en-row">'+btn('play',speaker+(played?' Ещё раз':' Слушать'),'primary')+btn('slow',slow?'Скорость 0,65×':'Скорость 0,9×')+
        btn('read','Перейти к чтению')+'</div><p class="en-audio-status muted" role="status">'+(played?'Выберите перевод услышанной фразы.':'Прослушайте фразу до конца, затем выберите перевод.')+'</p>';
    }
    function exerciseView(){
      const list=exercises(), key=practiceKey();
      const speech=mode==='listen', dialog=mode==='requests', assemble=key==='build';
      const selecting=speech||(dialog&&!requestWriting);
      const dropdown=pick('filter',[[-1,'Грамматика · все темы'],...exerciseSets.map((t,i)=>[i,(i<topics.length?(i+1)+'. ':'Слова · ')+t.title])],topicFilter,'Набор предложений');
      let before='';
      if(!speech)before=btn('select-practice',dialog?'Выбрать ответ · '+count(data.requestChoice)+'/'+list.length:'Собрать',selecting||assemble?'en-active':'')+
        btn('type-practice',dialog?'Написать · '+count(data.requestWrite)+'/'+list.length:'Написать',!selecting&&!assemble?'en-active':'');
      if(!dialog)before+=dropdown;
      const heading=dialog?'Разговор с мастером':speech?(reading?'Чтение':'Понимание на слух'):assemble?'Составьте предложение':'Переведите на английский';
      const sub=dialog?item.context:exerciseSets[item.topic].title;
      const prompt=dialog?'<div class="en-dialog"><div class="en-row"><strong lang="en">'+item.question+'</strong>'+sound(item.question)+'</div><details><summary>Перевод вопроса</summary>'+item.meaning+'</details></div><p>'+item.ru+'</p>':
        speech?(answered?'':listenView()):'<h3 class="en-prompt">'+item.ru+'</h3>';
      let body;
      if(answered){
        const previous=answered.value&&!answered.ok?'<div>Ваш ответ — '+esc(answered.value)+'</div>':'';
        body=feedback(answered.ok,previous+(speech?'<div>'+item.ru+'</div>':'')+answered.msg+' '+item.note,item.en,dialog?item.question+' · '+item.ru:item.ru)+
          '<div class="en-row">'+btn('next','Далее','primary')+btn('retry','Повторить')+(!dialog&&item.topic<topics.length?btn('rule','К правилу'):'')+'</div>';
      }else if(selecting){
        body='<div class="en-options">'+pool.map((q,n)=>btn('option',speech?esc(q.ru):english(q.en),'en-option','data-id="'+n+'" '+(speech&&!reading&&!played?'disabled':''))).join('')+'</div>';
      }else {
        body=(assemble?buildView():field())+
          (hints?note('Подсказка — '+esc(clue(item.en))+'<br>'+item.note):'')+
          '<div class="en-row en-submit">'+btn('check','Проверить','primary')+btn('hint','Подсказка')+btn('answer','Показать образец')+'</div>'+
          (exerciseAssisted?note(helpMessage(item.id)):'')+
          '<p class="en-fine">'+(assemble?'Восстановите фразу из предложенных слов.':'Время можно записать как seven, 7 или 07:00. Тренажёр принимает несколько вариантов ответа. Другие точные переводы тоже возможны.')+'</p>';
      }
      return '<div class="en-tools">'+before+'</div><section class="panel en-section">'+title(heading,list.filter(x=>data[key][x.id]).length+' из '+list.length+' выполнено')+
        (dialog?'<p class="en-summary">Практика, включая прежние результаты · '+count(data.requests)+' из '+list.length+'. Выбор и письмо без подсказок учитываются отдельно.</p>':'')+
        '<span class="en-kicker">'+esc(sub)+'</span>'+prompt+body+'</section>';
    }
    function submitExercise(target,reveal=false){
      if(answered)return;
      const key=practiceKey();
      const select=mode==='listen'||(mode==='requests'&&!requestWriting);
      if(mode==='listen'&&!reading&&!played)return;
      if(!select && !reveal){
        if(key==='build') {
          if(chosen.length!==pool.length){
            $('.en-alert').textContent='Используйте все слова из набора.';return;
          }
          typed=chosen.map(n=>pool[n]).join(' ');
        }
        if(!validEntry())return;
      }
      const ok=!reveal&&(select?target===item:[item.en,...(replies[item.id]||[])].some(text=>equivalent(text,typed)));
      const value=select?(mode==='listen'?target.ru:target.en):typed;
      if(mode==='requests'&&ok)data.requests[item.id]=true;
      if(!ok&&(key==='write'||key==='requestWrite'||key==='build'))recordHelp(item.id);
      const msg=ok?(exerciseAssisted?helpMessage(item.id):''):reveal?'Сравните с образцом.':select?'':difference(value,item.en);
      answered={ok,msg,value};
      log(ok,exerciseAssisted?null:key,item.id);draw();
    }
    function playPrompt(){
      if(answered)return;
      reading=false; speechFailure=''; played=false;draw();
      $('.en-audio-status').textContent='Воспроизведение…';
      speak(item.en,slow?0.65:0.9,ok=>{
        if(ok)played=true;
        else {reading=true;speechFailure='Не удалось воспроизвести фразу.';}
        draw();
      });
    }
    function resetReport(){
      reportText=['','','','']; reportCheck=[]; reportHint=[];reportShown=false;
      reportAssisted=assisted(reports[currentReport].id);
    }
    function markReportHelp(){
      reportAssisted=true;
      recordHelp(reports[currentReport].id);
    }
    function reportView(){
      const report=reports[currentReport];
      const full=report.lines.map(row=>row[1]).join(' ');
      const passed=reportCheck.length===4&&reportCheck.every(Boolean);
      return '<section class="panel en-section">'+title('Короткий отчёт мастеру',count(data.reportSolo)+' из '+reports.length+' самостоятельно')+
        '<div class="en-tools">'+pick('report',reports.map((r,i)=>[i,(data.reportSolo[r.id]?'✓ ':data.reports[r.id]?'◐ ':'')+(i+1)+'. '+r.title]),currentReport,'Ситуация')+'</div>'+
        '<p class="en-summary">Практика, включая прежние результаты · '+count(data.reports)+' из '+reports.length+'. ◐ Тренировка · ✓ Самостоятельно</p>'+
        '<p>Переведите четыре фразы. Для самостоятельного зачёта напишите отчёт без подсказок и образца. Проверка учитывает несколько вариантов перевода.</p>'+
        (reportAssisted&&!passed?note(helpMessage(report.id)):'')+
        '<div class="en-report">'+report.lines.map(([ru,en],i)=>{
          const status=reportCheck[i];
          return '<div class="en-line"><label for="en-line-'+i+'"><strong>'+(i+1)+'. '+reportLabels[i]+'</strong><span>'+ru+'</span></label>'+
            '<div class="en-input-row"><input id="en-line-'+i+'" lang="en" type="text" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="По-английски" data-line="'+i+'" value="'+esc(reportText[i])+'" '+(passed?'readonly':'')+'>'+
            (!passed?btn('report-hint','Подсказка','','data-id="'+i+'"'):'')+'</div>'+
            (status===true?'<span class="en-pass">✓ Совпадает</span>':status===false?'<div class="en-fix">'+(reportText[i].trim()?difference(reportText[i],en):'Добавьте предложение.')+'</div>'+(reportText[i].trim()?memo(ru,en):''):'')+
            (reportHint[i]?note(reportHints[i]+'<br>'+clue(en)):'')+'</div>';
        }).join('')+'</div>'+
        (passed?feedback(true,reportAssisted?helpMessage(report.id):'Самостоятельный зачёт. Прочитайте отчёт вслух и перескажите его своими словами.',reportText.map(s=>s.trim().replace(/[.!?]+$/,'')+'.').join(' ')):
          reportShown?'<div class="en-example"><strong>Образец</strong><p lang="en">'+full+'</p>'+sound(full,'Слушать')+'</div>':'')+
        '<div class="en-row en-submit">'+(passed?btn('next-report','Следующий случай','primary')+btn('redo-report','Написать заново'):
          btn('check-report','Проверить отчёт','primary')+btn('show-report',reportShown?'Скрыть образец':'Показать образец')+
          (reportAssisted?btn('redo-report','Начать заново'):''))+'</div></section>';
    }
    function checkReport(){
      const report=reports[currentReport];
      reportCheck=report.lines.map((row,i)=>row.slice(1).some(x=>equivalent(x,reportText[i])));
      const passed=reportCheck.every(Boolean);
      // Wrong non-empty answers trigger feedback that reveals the first mismatched word.
      if(reportCheck.some((ok,i)=>!ok&&reportText[i].trim()))markReportHelp();
      if(passed&&!reportAssisted)data.reportSolo[report.id]=true;
      log(passed,'reports',report.id);
      draw();
      const missing=reportCheck.indexOf(false);
      if(missing>=0) $('#en-line-'+missing).focus();
    }

    lab.addEventListener('input',event=>{
      const el=event.target;
      if(el.classList.contains('en-search')){
        needle=el.value;page=0;$('.en-results').innerHTML=results();
      }else if(el.hasAttribute('data-en-entry'))typed=el.value;
      else if(el.hasAttribute('data-line')){
        reportText[+el.dataset.line]=el.value;
        reportCheck[+el.dataset.line]=null;
        el.closest('.en-line').querySelectorAll('.en-fix,.en-pass,.en-memo').forEach(node=>node.remove());
      }
    });
    lab.addEventListener('keydown',event=>{
      if(event.key!=='Enter'||event.isComposing)return;
      const el=event.target;
      if(el.hasAttribute('data-en-entry')){
        event.preventDefault();
        if(mode==='cards')checkCard(false);else submitExercise();
      }else if(el.hasAttribute('data-line')&&!el.readOnly){
        event.preventDefault();
        const n=+el.dataset.line;
        if(n===3)checkReport();else $('#en-line-'+(n+1)).focus();
      }
    });
    lab.addEventListener('change',event=>{
      const el=event.target;
      switch(el.dataset.pick){
        case 'group':group=el.value;page=0;nextCard();break;
        case 'filter':topicFilter=+el.value;item=null;nextExercise();break;
        case 'report':currentReport=+el.value;resetReport();break;
        default:return;
      }
      draw();
    });
    lab.addEventListener('click',event=>{
      const el=event.target.closest('button[data-en]');
      if(!el || el.disabled)return;
      const act=el.dataset.en, n=Number(el.dataset.id);
      switch(act){
        case 'memo':
          window.Memo?.open({question:el.dataset.question,answer:el.dataset.answer,context:'Английский',source:'#english/'+mode});
          return;
        case 'mode':open(el.dataset.id);return;
        case 'sound':
          $('.en-alert').textContent='';
          speak(el.dataset.say,0.84,ok=>{if(!ok)$('.en-alert').textContent='Озвучка недоступна. Проверьте, установлен ли английский голос в системе.';});
          return;
        case 'clear':group='';needle='';page=0;stars=false;nextCard();break;
        case 'clear-search':needle='';page=0;nextCard();break;
        case 'word-phrases':topicFilter=topics.length+categories.indexOf(group);practice='build';open('phrases');return;
        case 'star':{
          const id=vocabulary[n].en;
          if(data.stars[id])delete data.stars[id];else data.stars[id]=true;save();break;
        }
        case 'stars':stars=!stars;page=0;nextCard();break;
        case 'one':mode='cards';nextCard(vocabulary[n]);break;
        case 'prev-page':case 'next-page':page+=act==='prev-page'?-1:1;draw();$('.en-tools').scrollIntoView({block:'nearest'});return;
        case 'next-card':nextCard();break;
        case 'early':{
          const sorted=wordSet().sort((a,b)=>data.cards[a.en].due-data.cards[b.en].due);
          nextCard(sorted[earlyIndex++%sorted.length]);break;
        }
        case 'recall':cardPhase='recall';silence();draw(true);return;
        case 'test-card':case 'show-card':checkCard(act==='show-card');return;
        case 'hint':
          hints=1;
          if(mode==='requests'||mode==='phrases'){
            recordHelp(item.id);
            exerciseAssisted=true;
          }
          draw(true);return;
        case 'topic':switchTopic(n);return;
        case 'all-topics':switchTopic(-1);return;
        case 'grammar-step':switchTopic(selectedTopic,n);return;
        case 'gap':{
          const q=topics[selectedTopic].tasks[grammarIndex];
          const ok=el.dataset.value===q.key;
          answered={ok,value:el.dataset.value};log(ok,'grammar',q.id);break;
        }
        case 'retry-grammar':answered=null;break;
        case 'next-gap':
          if(grammarIndex+1<topics[selectedTopic].tasks.length)switchTopic(selectedTopic,grammarIndex+1);
          else switchTopic(selectedTopic+1);
          return;
        case 'topic-phrases':topicFilter=selectedTopic;practice='build';open('phrases');return;
        case 'rule':mode='grammar';switchTopic(item.topic,topics[item.topic].tasks.indexOf(item));return;
        case 'select-practice':case 'type-practice':
          if(mode==='requests')requestWriting=act==='type-practice';
          else practice=act==='type-practice'?'write':'build';
          nextExercise(true);break;
        case 'place':if(!chosen.includes(n))chosen.push(n);break;
        case 'undo':chosen=chosen.filter(x=>x!==n);break;
        case 'option':submitExercise(pool[n]);return;
        case 'check':case 'answer':submitExercise(null,act==='answer');return;
        case 'retry':case 'next':nextExercise(act==='retry');break;
        case 'retry-sound':speechFailure='';nextExercise();playPrompt();return;
        case 'play':playPrompt();return;
        case 'slow':slow=!slow;playPrompt();return;
        case 'read':silence();reading=true;speechFailure='Вы выбрали чтение.';break;
        case 'report-hint':reportHint[n]=!reportHint[n];if(reportHint[n])markReportHelp();break;
        case 'check-report':checkReport();return;
        case 'show-report':reportShown=!reportShown;if(reportShown)markReportHelp();break;
        case 'next-report':currentReport=(currentReport+1)%reports.length;resetReport();break;
        case 'redo-report':resetReport();break;
        default:return;
      }
      draw();
    });
    open(mode);
  };
})();
