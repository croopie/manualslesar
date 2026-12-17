(() => {
'use strict';
// В движок уходят варианты в исходном порядке. Перемешивание выполняется при показе.
const ask=(q,answer,b,c,why)=>({q,options:[answer,b,c],why});
window.campaignRadio={
 'english/phrases':{
  brief:'Ты у ограждения. Мастер по рации уточняет, где ты и видишь ли машиниста.',
  explain:'I — «я», you — «ты». Слова can see означают «вижу», а cannot see — «не вижу». Назови того, кто смотрит, первым.',
  practice:ask('Ты видишь машиниста. Что скажешь?', 'I can see the operator.', 'The operator can see me.', 'I cannot see the operator.', 'I can see говорит о том, что видишь ты. Знает ли машинист, где ты, пока неизвестно.'),
  trial:ask('Машинист спрашивает «Can you see me?» Кабина скрыта за кузовом. Как ответишь?', 'No, I cannot see you.', 'No, you cannot see me.', 'Yes, I can see you.', 'Вопрос о твоём обзоре. Сообщи об отсутствии видимости и оставайся вне опасной зоны.'),
  recall:ask('Мастер говорит «I cannot see the truck». Что ты узнал?', 'Мастер не видит грузовик', 'Водитель не видит мастера', 'Мастер не слышит водителя', 'I относится к говорящему. После see стоит то, что он пытается увидеть.'),
  en:'I can see the barrier.',ru:'Я вижу ограждение.',
  hint:'Начни с I. После can поставь see, затем назови ограждение со словом the.'
 },
 'a2/order':{
  brief:'В бригаде два человека. Объясни мастеру, кто осматривает погрузчик, а кто записывает дефекты.',
  explain:'Обычный порядок в английском такой — кто, что делает, с чем. Говоря о конкретном погрузчике, поставь перед его названием the — the loader.',
  practice:ask('Выбери начало сообщения «Я проверяю ковш». ___ the bucket.', 'I check', 'Check I', 'I the check', 'Я — I, проверяю — check. Дальше назови деталь.'),
  trial:ask('В отчёте записано «The driver checks the tyres». Кто выполняет проверку?', 'Водитель', 'Механик', 'Мастер смены', 'The driver стоит перед действием checks. Tyres — шины, их проверяют.'),
  recall:ask('Нужна обычная фраза «Мы записываем дефекты». Какой порядок слов подходит?', 'We record the faults.', 'Record we the faults.', 'We the faults record.', 'После We сразу идёт действие record, затем the faults.'),
  en:'We inspect the loader.',ru:'Мы осматриваем погрузчик.',
  hint:'Начни с We. Слово inspect ставь перед названием машины.'
 },
 'a2/be':{
  brief:'На стоянке два погрузчика. Передай, где стоит один из них и в каком состоянии его колёса.',
  explain:'В английском «ковш пуст» требует связки — The bucket is empty. Для одного предмета нужна is, для нескольких — are, для I — am.',
  practice:ask('Как сказать, что погрузчик в боксе? The loader ___ in the workshop.', 'is', 'are', 'am', 'Loader — одна машина. Перед местом нужен глагол is.'),
  trial:ask('Передай, что оба колеса мокрые. Both wheels ___ wet.', 'are', 'is', 'am', 'Both wheels — два колеса. О них говорят they are.'),
  recall:ask('Тебя просят назвать своё место. I ___ at the gate.', 'am', 'are', 'is', 'С I всегда идёт am. At the gate означает «у ворот».'),
  en:'The bucket is empty.',ru:'Ковш пуст.',
  hint:'Назови ковш с артиклем the. Между предметом и состоянием нужна связка is.'
 },
 'a2/habit':{
  brief:'Напарник принимает складскую тележку. Расскажи, что вы делаете с крепежом каждую смену.',
  explain:'Для повторяющегося действия подойдёт Present Simple. С I и we оставь глагол как есть, а с he и she обычно добавляй к нему s.',
  practice:ask('Каждую пятницу я пересчитываю гайки. I ___ the nuts every Friday.', 'count', 'counts', 'counting', 'После I достаточно count. Every Friday показывает, что действие повторяется.'),
  trial:ask('Один кладовщик проверяет остатки каждый день. The storekeeper ___ the stock every day.', 'checks', 'check', 'checking', 'О кладовщике можно сказать he или she. К глаголу check добавляется s.'),
  recall:ask('Мастер спрашивает об обычном порядке. Как сказать «Мы сортируем болты по размеру»?', 'We sort the bolts by size.', 'We sorted the bolts by size.', 'We will sort the bolts by size.', 'Sort с we передаёт привычку. Sorted относит работу в прошлое, will sort — в будущее.'),
  en:'We count the bolts every morning.',ru:'Мы пересчитываем болты каждое утро.',
  hint:'Сначала We count. За болтами поставь время — every morning.'
 },
 'a2/negative':{
  brief:'Мастер выдал две головки. Одна не подходит к гайке, а вторая не подходит к воротку. Опиши проблему.',
  explain:'Чтобы сказать «не подходит» об одном предмете, возьми does not fit, о нескольких — do not fit. Окончание s после does к глаголу не добавляй.',
  practice:ask('Эта головка не подходит. This socket ___ fit.', 'does not', 'do not', 'is not', 'Головка одна. Для отрицания действия fit используй does not.'),
  trial:ask('Как сообщить, что оба болта не проворачиваются? The bolts ___.', 'do not turn', 'does not turn', 'do not turns', 'Bolts — несколько болтов. После do not поставь turn без окончания.'),
  recall:ask('В заявке сказано «The nut does not move». Какой факт записан?', 'Гайка не двигается', 'Гайка отсутствует', 'Гайка двигается с трудом', 'Does not move означает отсутствие движения. Фраза не сообщает причины.'),
  en:'The wrench does not fit.',ru:'Ключ не подходит.',
  hint:'Начни с названия ключа. Перед fit нужны два слова отрицания.'
 },
 'a2/questions':{
  brief:'В карте замеров пустая строка. Узнай, готов ли прибор и проверяет ли мастер ноль.',
  explain:'Если спрашиваешь о состоянии, перенеси is или are в начало. Для действия в настоящем времени начни с Do или Does, затем назови исполнителя и глагол без окончания.',
  practice:ask('Прибор готов? ___ the gauge ready?', 'Is', 'Does', 'Do', 'Ready описывает состояние одного прибора. The gauge is ready превращается в Is the gauge ready?'),
  trial:ask('Ты проверяешь ноль перед каждым замером? ___ you check the zero reading before each measurement?', 'Do', 'Does', 'Are', 'Check — действие. Перед you в таком вопросе используется Do.'),
  recall:ask('Мастер сверяет размер? Does the mechanic ___ the size?', 'check', 'checks', 'checking', 'Does уже показывает форму вопроса. После названия человека нужен check.'),
  en:'Is the micrometer ready?',ru:'Микрометр готов?',
  hint:'Спроси о состоянии. Сначала Is, затем название прибора с the, в конце ready.'
 },
 'a2/wh':{
  brief:'Водитель сообщает о стуке. Уточни место и момент появления звука, чтобы записать жалобу точнее.',
  explain:'Where спрашивает о месте, when — о времени или моменте, why — о причине. Выбирай вопрос по тому, какой ответ тебе нужен.',
  practice:ask('Нужен ответ «Возле заднего моста». ___ do you hear the noise?', 'Where', 'When', 'Why', 'Near the rear axle указывает место. Вопрос о нём начинается с Where.'),
  trial:ask('Водитель отвечает «When I turn left». Какой вопрос он услышал?', 'When does it knock?', 'Where is the truck?', 'Why did you stop?', 'Он ответил «Когда я поворачиваю налево». Так можно описать условие стука, хотя причина ещё неизвестна.'),
  recall:ask('Хочешь узнать причину остановки. ___ is the machine out of service?', 'Why', 'Where', 'When', 'Why означает «почему». Out of service значит, что машина выведена из работы.'),
  en:'Where do you hear the noise?',ru:'Где ты слышишь шум?',
  hint:'Сначала вопросительное слово о месте. Сохрани порядок do you hear, затем назови шум.'
 },
 'a2/can':{
  brief:'Течь вернулась после ремонта. Попроси напарника показать фотографии старого уплотнения.',
  explain:'В просьбе начинай с Can you. Дальше сразу ставь действие — Can you help me? Слово to перед этим глаголом не требуется.',
  practice:ask('Попроси показать снимок. Can you ___ me the photo?', 'show', 'to show', 'showing', 'Can you show me означает «Можешь показать мне?». После can и you берём show.'),
  trial:ask('Нужна помощь с отчётом. Какая фраза обращена к напарнику с просьбой помочь тебе?', 'Can you help me?', 'Can I help you?', 'Can we help them?', 'You — кто поможет, me — кому. Can I help you? было бы предложением своей помощи.'),
  recall:ask('Напарник спрашивает «Can you read the part number?» Номер стёрт. Как ответишь?', 'I cannot read it.', 'I can read it.', 'I can order it.', 'Cannot означает «не могу». Не угадывай номер, если его не видно.'),
  en:'Can you show me the seal?',ru:'Можешь показать мне уплотнение?',
  hint:'После Can you поставь show me. В конце назови уплотнение с артиклем the.'
 },
 'english/requests':{
  brief:'На столе лежат два фильтра разного исполнения. Мастер попросил принести один из них, но номер плохо слышно.',
  explain:'Если часть просьбы непонятна, уточни её до действия. Which означает «который из нескольких», а repeat — «повторить».',
  practice:ask('Мастер сказал «Bring me the filter». На столе два разных. Как уточнить выбор?', 'Which filter do you need?', 'When do you need it?', 'Where is the filter?', 'Which filter уточняет, какой именно фильтр нужен. When спросит о времени, where — о месте.'),
  trial:ask('По рации обрывается конец номера. Что ты попросишь?', 'Can you repeat the number?', 'Can you check the price?', 'Can you order the filter?', 'Repeat the number — повторить номер. Сверь его полностью до подбора детали.'),
  recall:ask('Мастер говорит «Read the number back to me». Что он хочет услышать?', 'Номер, который ты записал', 'Когда привезут фильтр', 'Где ты нашёл маркировку', 'Read it back — зачитать услышанное в ответ, чтобы вы могли проверить запись.'),
  en:'Which filter do you need?',ru:'Какой фильтр тебе нужен?',
  hint:'Начни с Which filter. После названия детали поставь do you и действие need.'
 },
 'a2/now':{
  brief:'Погрузчик на учебном стенде. По рации просят описать, что сейчас происходит со штоком и ковшом.',
  explain:'Для действия прямо сейчас поставь am, is или are и глагол с окончанием ing. Например, the rod is moving означает «шток движется».',
  practice:ask('Шток сейчас выходит. The rod ___ extending.', 'is', 'are', 'am', 'Rod — один шток. С ним нужна форма is, затем extending.'),
  trial:ask('На экране поднимаются сразу две стрелы. Both booms are ___.', 'rising', 'rise', 'rises', 'Оба движения сейчас в процессе. После are нужен глагол с ing — rising.'),
  recall:ask('Спрашивают, что ты делаешь в эту секунду. Как сообщить «Я слежу за манометром»?', 'I am watching the gauge.', 'I watched the gauge.', 'I will watch the gauge.', 'Am watching передаёт процесс сейчас. Watched — прошлое, will watch — будущее.'),
  en:'The bucket is moving.',ru:'Ковш движется.',
  hint:'Сначала назови ковш. Добавь is и действие с окончанием ing.'
 },
 'a2/was':{
  brief:'Сравни журнал утренней и дневной проверок гидроцилиндра. Мастеру важно состояние деталей именно утром.',
  explain:'Для прошлого состояния одного предмета ставь was, для нескольких — were. Сравни The rod was dry и The hoses were dry.',
  practice:ask('Утром шток был сухим. The rod ___ dry this morning.', 'was', 'were', 'are', 'Указан один шток и прошлое состояние. Was здесь значит «был».'),
  trial:ask('Обе линии были холодными до опыта. Both lines ___ cold before the test.', 'were', 'was', 'are', 'Обе линии — множественное число. Were показывает, что речь о времени до опыта.'),
  recall:ask('Как спросить о вчерашнем состоянии масла? ___ the oil hot yesterday?', 'Was', 'Were', 'Is', 'Oil здесь требует единственного числа. Yesterday переносит вопрос в прошлое.'),
  en:'The cylinder was cold.',ru:'Цилиндр был холодным.',
  hint:'Сначала назови цилиндр. Для одного предмета в прошлом поставь was перед признаком.'
 },
 'a2/done':{
  brief:'Восстанови события вчерашней смены по журналу. Мастер спрашивает, что ты увидел и записал.',
  explain:'Для законченного события в прошлом у многих глаголов появляется ed — check превращается в checked. Другие формы нужно запомнить парами — see и saw, find и found.',
  practice:ask('Вчера я проверил уровень. I ___ the level yesterday.', 'checked', 'check', 'am checking', 'Проверка завершилась вчера, поэтому нужен checked.'),
  trial:ask('В прошлую смену мы увидели пену в баке. We ___ foam in the tank last shift.', 'saw', 'see', 'are seeing', 'Прошедшая форма see — saw. Сам факт пены ещё не доказывает её причину.'),
  recall:ask('При вчерашнем осмотре нашли утечку. Yesterday we ___ a leak.', 'found', 'find', 'will find', 'Find значит «найти». В сообщении о прошлом событии говори found.'),
  en:'I recorded the oil temperature.',ru:'Я записал температуру масла.',
  hint:'После I поставь recorded — «записал». Температура масла — oil temperature.'
 },
 'a2/did':{
  brief:'Стрела стала подниматься медленнее. Уточни, что проверяли до появления симптома.',
  explain:'В вопросе о прошлом поставь Did перед человеком. После did и did not бери обычную форму глагола — Did you check? или I did not check.',
  practice:ask('Ты менял фильтр? Did you ___ the filter?', 'change', 'changed', 'changing', 'Did уже показывает прошлое. Второе окончание ed не нужно.'),
  trial:ask('Человек уже закончил проверку. Спроси, видел ли он утечку тогда.', 'Did you see a leak?', 'Do you see a leak?', 'Did you saw a leak?', 'Прошедшее время задаёт Did. После you остаётся начальная форма see.'),
  recall:ask('Как честно сказать «Мы не измеряли расход»? We did not ___ the flow rate.', 'measure', 'measured', 'measuring', 'После did not глагол measure остаётся без окончания. Такой ответ показывает, что данных о расходе пока нет.'),
  en:'Did you check the pump?',ru:'Ты проверял насос?',
  hint:'Поставь Did перед you, потом check и название насоса с артиклем the.'
 },
 'a2/ongoing':{
  brief:'На записи с дизельного стенда слышен стук. Расскажи, что происходило в момент, когда загорелась лампа.',
  explain:'Для процесса в конкретный момент прошлого выбери was или were и глагол с ing. Например, was running — «работал в тот момент».',
  practice:ask('Двигатель работал, когда раздался стук. The engine ___ running when we heard the knock.', 'was', 'were', 'is', 'Двигатель один. О процессе в прошлом говорим was running.'),
  trial:ask('В момент сигнала оба вентилятора вращались. Both fans ___ when the light came on.', 'were turning', 'was turning', 'are turning', 'Fans — несколько вентиляторов. Процесс шёл в прошлом, поэтому нужно were turning.'),
  recall:ask('Мастер спросил «What were you doing then?» Как описать процесс в тот момент?', 'I was reading the gauge.', 'I will read the gauge.', 'I am reading the gauge.', 'Then здесь означает «в тот момент». С I в прошлом поставь was перед reading.'),
  en:'The engine was losing power.',ru:'Двигатель терял мощность.',
  hint:'Сначала двигатель. Затем was и глагол losing. В конце назови, что он терял.'
 },
 'a2/future':{
  brief:'Дизель теряет тягу. Договорись с мастером, какие данные ты соберёшь к следующей проверке.',
  explain:'Обещание можно начать с I will. Для намеченного плана удобно We are going to, а после обеих конструкций поставь действие без окончания.',
  practice:ask('Ты обещаешь отправить показания. I will ___ the readings.', 'send', 'sent', 'sending', 'После will нужен send. Sent — форма прошедшего времени.'),
  trial:ask('План уже согласован. Мы собираемся сравнить два отчёта. We ___ compare the two reports.', 'are going to', 'is going to', 'are going', 'С we нужна форма are. Перед действием compare сохрани to.'),
  recall:ask('В каком сообщении проверка фильтра ещё впереди?', 'I will check the filter.', 'I checked the filter.', 'I have checked the filter.', 'Will check — обещание на будущее. В двух других фразах проверка уже выполнена.'),
  en:'We are going to check the intake.',ru:'Мы собираемся проверить впуск.',
  hint:'Начни с We are going to. Затем назови действие и впуск.'
 },
 'a2/result':{
  brief:'Перед диагностикой коробки мастер сверяет, какие узлы вы уже осмотрели. Назови выполненные проверки.',
  explain:'Для результата к этому моменту удобно have или has и третья форма глагола. С I и we говори have checked, с he и she — has checked.',
  practice:ask('Нам нужен результат к текущему моменту. We ___ checked the clutch.', 'have', 'has', 'are', 'We have checked означает, что сцепление уже проверили. Когда именно, здесь не указано.'),
  trial:ask('Один механик уже нашёл дефект. The mechanic has ___ the fault.', 'found', 'find', 'finding', 'У find третья форма found. После has она показывает, что дефект уже найден.'),
  recall:ask('Какой ответ означает, что осмотр вала уже выполнен?', 'I have inspected the shaft.', 'I am inspecting the shaft.', 'I will inspect the shaft.', 'Have inspected сообщает о готовом результате. Am inspecting означает, что осмотр ещё идёт.'),
  en:'We have checked the gearbox.',ru:'Мы уже проверили коробку передач.',
  hint:'Начни с We. Между исполнителем и проверенным узлом поставь have checked.'
 },
 'a2/and':{
  brief:'При разборе жалобы на коробку мастер просит перечислить два симптома. Потом он уточнит, на какой передаче они появились.',
  explain:'And объединяет два факта. Or предлагает выбор между вариантами.',
  practice:ask('Есть и шум, и вибрация. I can hear a noise ___ feel a vibration.', 'and', 'or', 'before', 'Оба ощущения есть одновременно. And объединяет hear и feel.'),
  trial:ask('Мастер хочет выбрать одно из двух. In first gear ___ second gear?', 'or', 'and', 'because', 'Or означает «или». Мастер уточняет, о какой передаче идёт речь.'),
  recall:ask('Заказаны обе детали. We ordered a bearing ___ a seal.', 'and', 'or', 'if', 'And подтверждает, что заказаны и подшипник, и уплотнение. Or оставило бы выбор открытым.'),
  en:'Is it noise or vibration?',ru:'Это шум или вибрация?',
  hint:'Начни с Is it. Сначала назови шум, затем слово для выбора и вибрацию.'
 },
 'a2/but':{
  brief:'Тягач вернулся на осмотр. Один симптом после ремонта исчез, второй остался. Сообщи об этом мастеру.',
  explain:'Если вторая часть противоречит ожиданию, соедини их через but — «но». Когда речь переходит на другую деталь, назови её после but.',
  practice:ask('Выбери именно «но». The noise is gone, ___ the vibration remains.', 'but', 'or', 'because', 'Шум исчез, но вибрация осталась. But подчёркивает разницу между результатами.'),
  trial:ask('Что осталось по отчёту «The cab is level but the trailer still leans»?', 'Прицеп по-прежнему наклонён', 'Кабина по-прежнему наклонена', 'Кабина и прицеп стоят ровно', 'После but назван прицеп. Still leans означает «всё ещё наклонён».'),
  recall:ask('Кронштейн новый, но трещина в раме осталась. Как закончить «The bracket is new but…»?', 'the frame is still cracked.', 'the frame is now intact.', 'the bracket is still cracked.', 'Трещина осталась в раме. После but назови frame и укажи состояние still cracked.'),
  en:'I checked both sides but found nothing.',ru:'Я проверил обе стороны, но ничего не нашёл.',
  hint:'После I назови проверку обеих сторон. Затем but и результат found nothing.'
 },
 'a2/because':{
  brief:'В рейс не вышли из-за предупреждения о низком давлении воздуха. Объясни решение и не приписывай вину непроверенной детали.',
  explain:'Because отвечает на вопрос «почему?». Сначала назови решение, после because — известную причину этого решения.',
  practice:ask('Нужно сказать «потому что». We stopped ___ the warning light came on.', 'because', 'so', 'or', 'Загорелась лампа, поэтому остановились. После because назван повод для остановки.'),
  trial:ask('Горит предупреждение о давлении воздуха. Компрессор не проверяли. Чем честно закончить «We cancelled the trip because…»?', 'the air pressure warning was on.', 'the compressor was broken.', 'the air tank was damaged.', 'Известно о предупреждении. Причину потери давления ещё нужно установить.'),
  recall:ask('В отчёте «I called the mechanic because I heard a hiss» что стало поводом для звонка?', 'Я услышал шипение', 'Механик позвонил мне', 'Механик устранил утечку', 'После because сказано I heard a hiss. Это наблюдение, а место утечки пока неизвестно.'),
  en:'We stopped because air pressure was low.',ru:'Мы остановились, потому что давление воздуха было низким.',
  hint:'Сначала We stopped. После because назови давление воздуха, затем его состояние в прошлом.'
 },
 'a2/so':{
  brief:'На площадке грейдер остановили из-за потери обзора. Передай, что произошло и к какому решению это привело.',
  explain:'So означает «поэтому». Назови причину первой, затем поставь so и сообщи результат.',
  practice:ask('Нужна связка «поэтому». Visibility was poor, ___ we stopped.', 'so', 'because', 'or', 'Сначала описана плохая видимость. После so сказано, какое решение приняли.'),
  trial:ask('Передай два факта в порядке «причина → решение». Сначала пошёл густой дым, затем работу остановили.', 'We saw thick smoke, so we stopped work.', 'We stopped work, so we saw thick smoke.', 'We saw thick smoke because we stopped work.', 'Сначала скажи, что вы увидели дым. Остановка — следствие, её назови после so.'),
  recall:ask('Прочти запись «The blade was damaged, so we called the supervisor». Что сделали из-за повреждения отвала?', 'Позвонили руководителю', 'Заменили отвал', 'Вызвали водителя', 'So вводит решение. Called the supervisor означает, что связались с руководителем.'),
  en:'It was dark so we stopped.',ru:'Было темно, поэтому мы остановились.',
  hint:'Сначала It was dark. Дальше so и ваше решение.'
 },
 'a2/when':{
  brief:'Водитель экскаватора описывает щелчок во время движения стрелы. Запиши, что длилось и что случилось в один момент.',
  explain:'When значит «когда» и подходит для короткого события. While значит «пока» и часто вводит процесс, который длился какое-то время.',
  practice:ask('Я смотрел на стрелу, когда услышал щелчок. I was watching the boom ___ I heard a click.', 'when', 'so', 'because', 'When связывает наблюдение с моментом щелчка. Мы не утверждаем, что одно вызвало другое.'),
  trial:ask('Передай «пока каток двигался». The noise continued ___ the roller was moving.', 'while', 'before', 'after', 'Шум продолжался одновременно с движением. While вводит процесс, а before и after разделяют события по времени.'),
  recall:ask('«The alarm sounded when the blade touched the ground». В какой момент прозвучал сигнал?', 'При касании земли отвалом', 'До начала движения отвала', 'После остановки двигателя', 'When указывает на момент касания. Эта связь по времени ещё не объясняет причину сигнала.'),
  en:'I heard a click when the boom moved.',ru:'Я услышал щелчок, когда стрела сдвинулась.',
  hint:'Сначала I heard a click. После when назови стрелу и её движение в прошлом.'
 },
 'a2/before':{
  brief:'Мастер смотрит запись запуска. Ему важно, погасла ли лампа до запуска двигателя или после него.',
  explain:'Before означает «до того как», after — «после того как». Чтобы проверить себя, назови вслух событие, которое было первым.',
  practice:ask('Сначала загорелась лампа, затем запустился двигатель. The light came on ___ the engine started.', 'before', 'after', 'because', 'Лампа загорелась раньше запуска. Поставь before перед вторым событием.'),
  trial:ask('Что случилось первым? «The light went out after the engine started.»', 'Двигатель запустился', 'Лампа погасла', 'Оба события произошли одновременно', 'Лампа погасла после запуска. Событие после слова after произошло раньше.'),
  recall:ask('Сначала записали напряжение, потом отправили отчёт. I sent the report ___ I recorded the voltage.', 'after', 'before', 'while', 'Предложение начинается с отправки отчёта. Она произошла позже замера, поэтому нужен after.'),
  en:'The light went out after startup.',ru:'Лампа погасла после запуска.',
  hint:'После The light поставь went out — «погасла». Затем назови, после чего это произошло.'
 },
 'a2/if':{
  brief:'Передай сменщику условие остановки. Если предупреждение вернётся, работу нужно безопасно прекратить и сообщить мастеру.',
  explain:'If означает «если». Для возможного события после if достаточно настоящего времени, а для будущего решения подойдёт will.',
  practice:ask('Мы остановимся, если сигнал повторится. We will stop if the alarm ___ again.', 'sounds', 'will sound', 'sounded', 'После if о возможном будущем событии говорим в настоящем. Alarm в единственном числе, поэтому sounds.'),
  trial:ask('В чём разница? «I will call you if the warning returns.»', 'Звонок зависит от повторного предупреждения', 'Предупреждение уже повторилось', 'Звонок уже сделан', 'If вводит условие. Из этой фразы нельзя заключить, что предупреждение уже вернулось.'),
  recall:ask('Это договорённость на будущее. Мы сообщим мастеру, если увидим течь. We ___ the supervisor if we see a leak.', 'will tell', 'told', 'were telling', 'Решение сообщить относится к будущему, поэтому will tell. Само условие уже выражено через if we see.'),
  en:'We will stop if the warning returns.',ru:'Мы остановимся, если предупреждение вернётся.',
  hint:'Начни с We will, затем действие. В условии после if назови предупреждение и добавь returns.'
 },
 'english/reports':{
  brief:'Осталось передать смену. На прогретой машине слышен стук. В журнале есть результаты осмотра, но точная причина ещё не установлена.',
  explain:'Начни с наблюдения, затем скажи, что проверил и какой получил результат. Если причина неизвестна, так и скажи — The cause is still unknown.',
  practice:ask('Слышен стук, разборки не было. Какая запись передаёт наблюдение без догадки?', 'I heard a knock.', 'The bearing failed.', 'The piston is broken.', 'I heard a knock описывает звук. Остальные фразы утверждают конкретную поломку без доказательств.'),
  trial:ask('Уровень масла проверили, он в норме. Давление не измеряли. Что внести в отчёт?', 'I checked the oil level. It was normal.', 'I checked the oil pressure. It was normal.', 'I will check the oil level tomorrow.', 'Oil level — уровень, oil pressure — давление. Проверка уровня уже состоялась, поэтому checked.'),
  recall:ask('В отчёте «The noise is still there. The cause is unknown.» Какой статус передашь следующей смене?', 'Шум остался, причина не установлена', 'Шум исчез, причину установили', 'Шум остался, причина подтверждена', 'Still there означает, что симптом сохраняется. Unknown сообщает о неизвестной причине.'),
  en:'The cause is still unknown.',ru:'Причина всё ещё неизвестна.',
  hint:'Сначала The cause, затем is. Между связкой и unknown поставь still.'
 }
};
})();
