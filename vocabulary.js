// Each row contains a headword, its meaning, an example and its translation.
(() => {
  const vocabulary = [];

  function add(group, rows) {
    for (const row of rows.trim().split("\n")) {
      const [en, ru, example, translation] = row.split("|");
      vocabulary.push({ en, ru, example, translation, group });
    }
  }

  add("Знакомство и общение", `
hello|здравствуйте, привет|Hello, my name is Alex.|Здравствуйте, меня зовут Алекс.
hi|привет (неформально)|Hi, Sam!|Привет, Сэм!
good morning|доброе утро|Good morning, Anna!|Доброе утро, Анна!
good afternoon|добрый день|Good afternoon, Mr. Brown.|Добрый день, мистер Браун.
good evening|добрый вечер|Good evening, everyone!|Всем добрый вечер!
how are you|как дела|How are you today?|Как у вас сегодня дела?
fine|хорошо, в порядке (о самочувствии)|I am fine, thanks.|У меня всё хорошо, спасибо.
nice to meet you|приятно познакомиться|Nice to meet you, Mike.|Приятно познакомиться, Майк.
goodbye|до свидания|Goodbye, see you tomorrow!|До свидания, увидимся завтра!
see you|увидимся|See you on Monday!|Увидимся в понедельник!
please|пожалуйста (при просьбе)|Please speak slowly.|Пожалуйста, говорите медленно.
thanks|спасибо|Thanks for your help.|Спасибо за помощь.
thank you|спасибо вам|Thank you for your time.|Спасибо вам за уделённое время.
you're welcome|пожалуйста (в ответ на благодарность)|You're welcome, Alex.|Пожалуйста, Алекс.
sorry|извините|Sorry, I am late.|Извините, я опоздал.
excuse me|извините (чтобы привлечь внимание)|Excuse me, where is the office?|Извините, где офис?
yes|да|Yes, I can help.|Да, я могу помочь.
no|нет|No, it is too hot.|Нет, это слишком горячо.
OK|хорошо, в порядке|Is everything OK?|Всё в порядке?
welcome|добро пожаловать|Welcome to our workshop!|Добро пожаловать в нашу мастерскую!
name|имя|What is your name?|Как вас зовут?
English|английский язык|I am learning English.|Я учу английский язык.
Russian|русский язык|Do you speak Russian?|Вы говорите по-русски?
word|слово|What does this word mean?|Что значит это слово?
question|вопрос|I have a question.|У меня есть вопрос.
answer|ответ|I know the answer.|Я знаю ответ.
again|ещё раз, снова|Please say that again.|Пожалуйста, скажите это ещё раз.
slowly|медленно|Please read it slowly.|Пожалуйста, прочитайте это медленно.
together|вместе|We work together.|Мы работаем вместе.
`);

  add("Местоимения и вопросы", `
I|я|I am a mechanic.|Я механик.
you|ты, вы|Are you ready?|Вы готовы?
he|он|He is a driver.|Он водитель.
she|она|She is our manager.|Она наш руководитель.
it|он, она, оно (о предмете)|Where is the key? It is here.|Где ключ? Он здесь.
we|мы|We are a team.|Мы команда.
they|они|They are outside.|Они снаружи.
me|меня, мне|Can you help me?|Вы можете мне помочь?
my|мой, моя, моё, мои|This is my bag.|Это моя сумка.
your|твой, ваш|Is this your phone?|Это ваш телефон?
his|его (чей?)|His truck is blue.|Его грузовик синий.
her|её (чей?)|Her name is Kate.|Её зовут Кейт.
our|наш, наша, наше, наши|Our shift starts at seven.|Наша смена начинается в семь.
their|их (чей?)|Their tools are here.|Их инструменты здесь.
this|этот, эта, это|This bolt is new.|Этот болт новый.
that|тот, та, то|That door is open.|Та дверь открыта.
these|эти|These gloves are clean.|Эти перчатки чистые.
those|те|Those tires are old.|Те шины старые.
who|кто|Who is on duty?|Кто дежурит?
what|что, какой|What is in the box?|Что в коробке?
where|где, куда|Where is the driver?|Где водитель?
when|когда|When is the break?|Когда перерыв?
why|почему|Why is the light on?|Почему горит лампочка?
which|который, какой из|Which key do you need?|Какой ключ вам нужен?
how|как|How does it work?|Как это работает?
how much|сколько (цена, объём)|How much oil do we need?|Сколько масла нам нужно?
how many|сколько (штук)|How many bolts do we need?|Сколько болтов нам нужно?
how long|как долго, сколько времени|How long is the trip?|Сколько времени занимает поездка?
`);

  add("Слова для простых фраз", `
a|неопределённый артикль перед согласным звуком|I need a pen.|Мне нужна ручка.
an|неопределённый артикль перед гласным звуком|We have an hour.|У нас есть час.
the|определённый артикль (уже известно, о чём речь)|The key is on the desk.|Ключ лежит на столе.
and|и|Bring a pen and paper.|Принесите ручку и бумагу.
or|или|Tea or coffee?|Чай или кофе?
but|но|The truck is old but clean.|Грузовик старый, но чистый.
because|потому что|We stopped because it was dark.|Мы остановились, потому что было темно.
if|если|Call me if you need help.|Позвоните мне, если нужна помощь.
so|поэтому|It is late, so we must go.|Уже поздно, поэтому нам пора идти.
not|не|It is not safe.|Это небезопасно.
also|тоже, также|I also work here.|Я тоже здесь работаю.
very|очень|It is very cold.|Очень холодно.
too|слишком|This box is too heavy.|Эта коробка слишком тяжёлая.
only|только|We have only one key.|У нас только один ключ.
all|все, весь|All the parts are here.|Все детали здесь.
some|немного, несколько|We need some water.|Нам нужно немного воды.
any|какие-нибудь, сколько-нибудь|Do we have any spare parts?|У нас есть запасные детали?
more|больше, ещё|We need more time.|Нам нужно больше времени.
less|меньше|This truck uses less fuel.|Этот грузовик расходует меньше топлива.
enough|достаточно|We have enough oil.|У нас достаточно масла.
each|каждый (по отдельности)|Check each item.|Проверьте каждый пункт.
both|оба, обе|Both doors are closed.|Обе двери закрыты.
one more|ещё один|We need one more bolt.|Нам нужен ещё один болт.
`);

  add("Основные глаголы", `
be|быть|Please be careful.|Будьте осторожны.
have|иметь, располагать|I have a new job.|У меня новая работа.
do|делать|What do you do here?|Чем вы здесь занимаетесь?
can|мочь, уметь|I can read this.|Я могу это прочитать.
must|должен, необходимо|You must wear a helmet.|Вы должны носить каску.
need|нуждаться, быть нужным|We need help.|Нам нужна помощь.
want|хотеть|I want to learn.|Я хочу научиться.
know|знать|I know this place.|Я знаю это место.
understand|понимать|I do not understand.|Я не понимаю.
think|думать|I think it is ready.|Думаю, всё готово.
remember|помнить|I remember the number.|Я помню номер.
forget|забывать|Do not forget your keys.|Не забудьте ключи.
learn|учить, узнавать|I learn new words every day.|Я учу новые слова каждый день.
speak|говорить, разговаривать|Do you speak English?|Вы говорите по-английски?
say|сказать|How do you say this in English?|Как это сказать по-английски?
tell|сказать кому-то, сообщить|Tell me your name.|Скажите мне ваше имя.
ask|спрашивать, просить|Ask the mechanic.|Спросите механика.
repeat|повторять|Please repeat the number.|Повторите номер, пожалуйста.
explain|объяснять|Can you explain this step?|Вы можете объяснить этот шаг?
show|показывать|Show me the problem.|Покажите мне, в чём проблема.
listen|слушать|Listen to the driver.|Послушайте водителя.
hear|слышать|I hear a noise.|Я слышу шум.
see|видеть|Can you see the mark?|Видите метку?
look|смотреть|Look at the picture.|Посмотрите на рисунок.
read|читать|Read the label.|Прочитайте надпись на этикетке.
write|писать, записывать|Write your name here.|Напишите здесь своё имя.
call|звонить, звать|Call the supervisor.|Позвоните мастеру.
help|помогать|Can I help you?|Я могу вам помочь?
wait|ждать|Wait here, please.|Подождите здесь, пожалуйста.
try|пробовать, пытаться|Try again tomorrow.|Попробуйте снова завтра.
work|работать|I work at a garage.|Я работаю в автосервисе.
live|жить|I live near the station.|Я живу рядом со станцией.
eat|есть, принимать пищу|We eat lunch at noon.|Мы обедаем в полдень.
drink|пить|I drink water.|Я пью воду.
buy|покупать|Where can I buy gloves?|Где я могу купить перчатки?
pay|платить|Can I pay by card?|Можно заплатить картой?
`);

  add("Где и куда", `
in|в, внутри|The key is in the box.|Ключ в коробке.
on|на поверхности|The book is on the table.|Книга на столе.
at|в, у (точка, место)|Meet me at the gate.|Встретьте меня у ворот.
under|под|The box is under the desk.|Коробка под столом.
above|выше, над|The sign is above the door.|Знак над дверью.
below|ниже|The level is below the mark.|Уровень ниже метки.
behind|за, позади|The shop is behind the office.|Магазин за офисом.
in front of|перед, впереди|The van is in front of the gate.|Фургон перед воротами.
between|между|The office is between two garages.|Офис между двумя гаражами.
near|около, рядом с|We are near the exit.|Мы рядом с выходом.
next to|рядом с, вплотную к|The chair is next to the desk.|Стул стоит рядом со столом.
inside|внутри|The driver is inside the cab.|Водитель внутри кабины.
outside|снаружи, на улице|It is cold outside.|На улице холодно.
to|к, в (направление)|Go to the office.|Идите в офис.
from|из, от|This part is from Germany.|Эта деталь из Германии.
into|внутрь|Put the tools into the bag.|Положите инструменты в сумку.
through|через, сквозь|Air flows through the filter.|Воздух проходит через фильтр.
around|вокруг|There is a fence around the yard.|Вокруг двора стоит забор.
with|с, при помощи|Come with me.|Пойдёмте со мной.
without|без|Do not enter without a helmet.|Без каски не входите.
for|для|This seat is for the driver.|Это сиденье для водителя.
of|из, чего-либо (связь между словами)|I need a liter of oil.|Мне нужен литр масла.
by|у, возле|The bag is by the door.|Сумка у двери.
here|здесь, сюда|Put it here.|Положите это сюда.
there|там, туда|The truck is over there.|Грузовик вон там.
left|левый, налево|Turn left at the gate.|Поверните налево у ворот.
right|правый, направо|The office is on the right.|Офис справа.
straight|прямо|Go straight ahead.|Идите прямо.
up|вверх|Look up.|Посмотрите вверх.
down|вниз|Look down.|Посмотрите вниз.
front|передняя часть, передний|Check the front door.|Проверьте переднюю дверь.
rear|задняя часть, задний|The rear window is dirty.|Заднее стекло грязное.
side|сторона, бок|Which side is damaged?|Какая сторона повреждена?
`);

  add("Числа и порядок", `
zero|ноль|The gauge reads zero.|Прибор показывает ноль.
one|один|I need one nut.|Мне нужна одна гайка.
two|два|We have two keys.|У нас два ключа.
three|три|Three trucks are here.|Здесь три грузовика.
four|четыре|There are four wheels.|Здесь четыре колеса.
five|пять|Wait five minutes.|Подождите пять минут.
six|шесть|We need six bolts.|Нам нужно шесть болтов.
seven|семь|It is seven o'clock.|Сейчас семь часов.
eight|восемь|I work eight hours a day.|Я работаю восемь часов в день.
nine|девять|The office opens at nine.|Офис открывается в девять.
ten|десять|We have ten minutes.|У нас десять минут.
eleven|одиннадцать|It is eleven now.|Сейчас одиннадцать.
twelve|двенадцать|This box holds twelve filters.|В эту коробку помещается двенадцать фильтров.
thirteen|тринадцать|We have thirteen nuts.|У нас тринадцать гаек.
fourteen|четырнадцать|I counted fourteen parts.|Я насчитал четырнадцать деталей.
fifteen|пятнадцать|The break is fifteen minutes.|Перерыв длится пятнадцать минут.
sixteen|шестнадцать|There are sixteen seats.|Здесь шестнадцать мест.
seventeen|семнадцать|Read page seventeen.|Прочитайте семнадцатую страницу.
eighteen|восемнадцать|The driver is eighteen.|Водителю восемнадцать лет.
nineteen|девятнадцать|Look at item nineteen.|Посмотрите на пункт девятнадцать.
twenty|двадцать|We ordered twenty seals.|Мы заказали двадцать уплотнений.
thirty|тридцать|The trip takes thirty minutes.|Поездка занимает тридцать минут.
forty|сорок|The tank holds forty liters.|Бак вмещает сорок литров.
fifty|пятьдесят|We drove fifty kilometers.|Мы проехали пятьдесят километров.
sixty|шестьдесят|An hour has sixty minutes.|В часе шестьдесят минут.
seventy|семьдесят|The part costs seventy dollars.|Деталь стоит семьдесят долларов.
eighty|восемьдесят|The temperature is eighty degrees.|Температура восемьдесят градусов.
ninety|девяносто|The angle is ninety degrees.|Угол равен девяноста градусам.
hundred|сто, сотня|We need a hundred washers.|Нам нужно сто шайб.
thousand|тысяча|The truck has done a thousand miles.|Грузовик прошёл тысячу миль.
first|первый, сначала|Read the manual first.|Сначала прочитайте руководство.
second|второй|Take the second box.|Возьмите вторую коробку.
third|третий|The third bolt is missing.|Третьего болта не хватает.
last|последний|This is the last step.|Это последний шаг.
next|следующий|What is the next step?|Какой следующий шаг?
half|половина|We have half an hour.|У нас есть полчаса.
`);

  add("Время и дни недели", `
time|время|What time is it?|Который час?
now|сейчас|We can start now.|Сейчас можно начинать.
today|сегодня|I work today.|Я сегодня работаю.
tomorrow|завтра|See you tomorrow.|Увидимся завтра.
yesterday|вчера|It was cold yesterday.|Вчера было холодно.
morning|утро|I work in the morning.|Я работаю утром.
afternoon|время после полудня|Come back this afternoon.|Вернитесь сегодня после обеда.
evening|вечер|I am free this evening.|Сегодня вечером я свободен.
night|ночь|We do not work at night.|Мы не работаем ночью.
minute|минута|Wait a minute.|Подождите минуту.
hour|час|It takes an hour.|Это занимает час.
day|день|We check it every day.|Мы проверяем это каждый день.
week|неделя|I start next week.|Я начинаю на следующей неделе.
month|месяц|The parts arrive next month.|Детали прибудут в следующем месяце.
year|год|The truck is a year old.|Грузовику один год.
Monday|понедельник|I start on Monday.|Я начинаю в понедельник.
Tuesday|вторник|The parts arrive on Tuesday.|Детали прибудут во вторник.
Wednesday|среда|It is Wednesday today.|Сегодня среда.
Thursday|четверг|Call me on Thursday.|Позвоните мне в четверг.
Friday|пятница|We finish on Friday.|Мы заканчиваем в пятницу.
Saturday|суббота|Are you free on Saturday?|Вы свободны в субботу?
Sunday|воскресенье|The shop is closed on Sunday.|В воскресенье магазин закрыт.
before|до, перед|Check the list before work.|Проверьте список перед работой.
after|после|Call me after lunch.|Позвоните мне после обеда.
during|во время|We met during the break.|Мы встретились во время перерыва.
until|до (момента времени)|Wait until noon.|Подождите до полудня.
early|рано|We start early.|Мы начинаем рано.
late|поздно, с опозданием|The bus is late.|Автобус опаздывает.
later|позже|I will call later.|Я позвоню позже.
soon|скоро|The bus will arrive soon.|Автобус скоро приедет.
always|всегда|I always check the date.|Я всегда проверяю дату.
often|часто|How often do you travel?|Как часто вы путешествуете?
sometimes|иногда|We sometimes work at night.|Иногда мы работаем ночью.
never|никогда|I never skip this step.|Я никогда не пропускаю этот шаг.
every|каждый (о периодичности)|We meet every Friday.|Мы встречаемся каждую пятницу.
then|затем, потом|Read the list, then sign it.|Прочитайте список, затем подпишите его.
`);

  add("Размеры и единицы", `
size|размер|What size do you need?|Какой размер вам нужен?
length|длина|Measure the length of the hose.|Измерьте длину шланга.
width|ширина|What is the width of the gate?|Какова ширина ворот?
height|высота|Check the height of the truck.|Проверьте высоту грузовика.
depth|глубина|Measure the tread depth.|Измерьте глубину протектора.
weight|вес|What is the weight of the load?|Сколько весит груз?
diameter|диаметр|Check the inside diameter.|Проверьте внутренний диаметр.
thickness|толщина|Measure the thickness of the plate.|Измерьте толщину пластины.
gap|зазор|The gap is too small.|Зазор слишком мал.
limit|предел, ограничение|The speed limit is 20 km/h.|Скорость ограничена до 20 км/ч.
meter|метр|The cable is one meter long.|Длина кабеля один метр.
millimeter|миллиметр|The gap is one millimeter.|Зазор составляет один миллиметр.
inch|дюйм|The pipe is one inch in diameter.|Диаметр трубы один дюйм.
kilometer|километр|The site is a kilometer away.|До стройплощадки один километр.
liter|литр|We need a liter of water.|Нам нужен литр воды.
kilogram|килограмм|This part weighs one kilogram.|Эта деталь весит один килограмм.
degree|градус|The temperature rose by one degree.|Температура поднялась на один градус.
speed|скорость|Check the speed on the display.|Посмотрите скорость на дисплее.
temperature|температура|The temperature is rising.|Температура растёт.
torque|крутящий момент, момент затяжки|Find the tightening torque in the manual.|Найдите момент затяжки в руководстве.
`);

  add("Движение и работа", `
go|идти, ехать|I go to work by bus.|Я езжу на работу на автобусе.
come|приходить, приезжать|Come here, please.|Подойдите сюда, пожалуйста.
walk|идти пешком|I walk to work.|Я хожу на работу пешком.
drive|вести машину|Can you drive a truck?|Вы умеете водить грузовик?
move|двигаться, перемещать|Do not move the truck.|Не перемещайте грузовик.
turn|поворачивать|Turn right at the sign.|Поверните направо у знака.
stop|останавливаться, останавливать|Stop at the gate.|Остановитесь у ворот.
park|парковать|Park in the marked area.|Припаркуйтесь в обозначенной зоне.
start|начинать, запускать|Do not start the engine.|Не запускайте двигатель.
finish|заканчивать|When do you finish work?|Когда вы заканчиваете работу?
leave|уходить, уезжать, оставлять|I leave at six.|Я ухожу в шесть.
return|возвращать, возвращаться|Return the tools after work.|Верните инструменты после работы.
bring|приносить, привозить|Bring the manual, please.|Принесите руководство, пожалуйста.
take|брать|Take a clean cloth.|Возьмите чистую тряпку.
give|давать|Give me a minute.|Дайте мне минуту.
put|класть, ставить|Put the key on the desk.|Положите ключ на стол.
keep|хранить, держать|Keep the tools here.|Храните инструменты здесь.
hold|держать в руках|Can you hold the light?|Можете подержать фонарь?
carry|нести, переносить|I carry my tools in a bag.|Я ношу инструменты в сумке.
find|находить|I cannot find the key.|Я не могу найти ключ.
get|получать, доставать|Where can I get a new filter?|Где я могу взять новый фильтр?
choose|выбирать|Choose the correct size.|Выберите подходящий размер.
use|использовать|Use a clean container.|Используйте чистую ёмкость.
make|делать, создавать|Make a list of the parts.|Составьте список деталей.
open|открывать|Open the toolbox.|Откройте ящик с инструментами.
close|закрывать|Close the door.|Закройте дверь.
push|толкать|Push the cart slowly.|Толкайте тележку медленно.
pull|тянуть|Pull the drawer out.|Выдвиньте ящик.
lift|поднимать|Do not lift this alone.|Не поднимайте это в одиночку.
lower|опускать|The operator can lower the bucket.|Оператор может опустить ковш.
raise|поднимать вверх|Raise your hand.|Поднимите руку.
load|загружать|We load the truck here.|Здесь мы загружаем грузовик.
unload|разгружать|Where can we unload the truck?|Где мы можем разгрузить грузовик?
deliver|доставлять|They deliver parts on Monday.|Они доставляют детали по понедельникам.
order|заказывать|We must order a new belt.|Нам нужно заказать новый ремень.
`);

  add("Осмотр и ремонт", `
check|проверять|Check the part number.|Проверьте номер детали.
inspect|осматривать|Inspect the tires for damage.|Осмотрите шины на предмет повреждений.
test|испытывать, проверять в работе|We test the unit on a stand.|Мы испытываем узел на стенде.
measure|измерять|Measure the gap.|Измерьте зазор.
compare|сравнивать|Compare the two readings.|Сравните два показания.
count|считать, пересчитывать|Count the washers.|Пересчитайте шайбы.
mark|помечать|Mark the damaged part.|Пометьте повреждённую деталь.
record|записывать, фиксировать|Record the reading.|Запишите показание прибора.
report|сообщать|Report any damage.|Сообщайте о любых повреждениях.
repair|ремонтировать|We repair trucks.|Мы ремонтируем грузовики.
replace|заменять|We need to replace the seal.|Нам нужно заменить уплотнение.
remove|снимать, удалять|Remove the old label.|Снимите старую наклейку.
install|устанавливать|We install new filters.|Мы устанавливаем новые фильтры.
fit|подходить по размеру|Does this belt fit?|Этот ремень подходит?
adjust|регулировать|Adjust the seat before driving.|Отрегулируйте сиденье перед поездкой.
tighten|затягивать|Use a torque wrench to tighten the bolts.|Для затяжки болтов используйте динамометрический ключ.
loosen|ослаблять, отпускать|Do not loosen this nut.|Не ослабляйте эту гайку.
unscrew|отвинчивать|I cannot unscrew this knob.|Я не могу отвинтить эту ручку.
connect|подсоединять|Where does this cable connect?|Куда подсоединяется этот кабель?
disconnect|отсоединять|Do not disconnect this hose.|Не отсоединяйте этот шланг.
lock|запирать, блокировать|Lock the cabinet.|Заприте шкаф.
unlock|отпирать, разблокировать|Can you unlock the door?|Вы можете отпереть дверь?
press|нажимать|Press the help button.|Нажмите кнопку помощи.
release|отпускать, высвобождать|Release the button.|Отпустите кнопку.
fill|заполнять|Do not fill above this line.|Не заполняйте выше этой линии.
drain|сливать жидкость|We drain used oil into a container.|Мы сливаем отработанное масло в ёмкость.
wash|мыть|Wash your hands before lunch.|Вымойте руки перед обедом.
wipe|вытирать, протирать|Wipe the mirror with a soft cloth.|Протрите зеркало мягкой тряпкой.
clean|чистить, очищать|Clean the workbench.|Очистите верстак.
lubricate|смазывать|Which parts do we lubricate?|Какие детали мы смазываем?
assemble|собирать из деталей|We assemble the unit here.|Здесь мы собираем узел.
take apart|разбирать на части|Do not take apart the pump.|Не разбирайте насос.
turn on|включать|Turn on the light.|Включите свет.
turn off|выключать|Turn off the light.|Выключите свет.
shut down|останавливать работу, выключать|We must shut down the machine.|Нужно остановить машину.
top up|доливать до нужного уровня|We need to top up the oil.|Нужно долить масло.
cool down|остывать|Let the engine cool down.|Дайте двигателю остыть.
warm up|прогреваться|The engine needs time to warm up.|Двигателю нужно время, чтобы прогреться.
run|работать (о двигателе)|Does the engine run smoothly?|Двигатель работает ровно?
`);

  add("Свойства и состояние", `
good|хороший|The tire is in good condition.|Шина в хорошем состоянии.
bad|плохой|We have a bad connection.|У нас плохой контакт.
new|новый|We need a new hose.|Нам нужен новый шланг.
old|старый|This is the old part.|Это старая деталь.
big|большой|The box is too big.|Коробка слишком большая.
small|маленький|I need a small bag.|Мне нужна маленькая сумка.
long|длинный|The cable is too long.|Кабель слишком длинный.
short|короткий|This hose is too short.|Этот шланг слишком короткий.
wide|широкий|The gate is wide enough.|Ворота достаточно широкие.
narrow|узкий|The road is narrow.|Дорога узкая.
high|высокий|The pressure is too high.|Давление слишком высокое.
low|низкий|The oil level is low.|Уровень масла низкий.
heavy|тяжёлый|The motor is heavy.|Мотор тяжёлый.
light|лёгкий|This bag is light.|Эта сумка лёгкая.
hot|горячий|The pipe is hot.|Труба горячая.
cold|холодный|The engine is cold.|Двигатель холодный.
dry|сухой|Use a dry cloth.|Используйте сухую тряпку.
wet|мокрый|The floor is wet.|Пол мокрый.
dirty|грязный|The filter is dirty.|Фильтр грязный.
empty|пустой|The tank is empty.|Бак пуст.
full|полный|The tank is full.|Бак полон.
fast|быстрый, быстро|The fan spins too fast.|Вентилятор вращается слишком быстро.
slow|медленный|The lift is slow.|Подъёмник работает медленно.
ready|готовый|The machine is ready.|Машина готова.
correct|правильный|Is this the correct part?|Это нужная деталь?
wrong|неправильный, неподходящий|This is the wrong size.|Это неподходящий размер.
same|такой же, одинаковый|The parts are the same size.|Детали одинакового размера.
different|другой, отличающийся|We need a different tool.|Нам нужен другой инструмент.
red|красный|The red light is on.|Горит красная лампочка.
green|зелёный|This wire is green.|Этот провод зелёный.
blue|синий|Use the blue box.|Используйте синюю коробку.
yellow|жёлтый|The sign is yellow.|Знак жёлтый.
black|чёрный|I see black smoke.|Я вижу чёрный дым.
white|белый|The label is white.|Этикетка белая.
`);

  add("Люди и мастерская", `
mechanic|механик, автослесарь|Ask the mechanic for help.|Обратитесь к механику за помощью.
driver|водитель|The driver is in the cab.|Водитель в кабине.
operator|оператор, машинист|The operator stopped the excavator.|Машинист остановил экскаватор.
supervisor|мастер, руководитель смены|Tell the supervisor about the leak.|Сообщите мастеру об утечке.
apprentice|ученик мастера|I am an apprentice.|Я ученик мастера.
customer|клиент, заказчик|The customer is waiting.|Клиент ждёт.
team|команда, бригада|We work as a team.|Мы работаем одной бригадой.
shift|рабочая смена|My shift ends at six.|Моя смена заканчивается в шесть.
break|перерыв|It is time for a break.|Пора сделать перерыв.
job|работа, задание|This job takes an hour.|Эта работа занимает час.
workshop|мастерская|The workshop is open.|Мастерская открыта.
garage|гараж, автосервис|The van is in the garage.|Фургон в гараже.
office|офис, кабинет|The office is upstairs.|Офис этажом выше.
warehouse|склад|The parts are in the warehouse.|Детали на складе.
yard|двор, открытая площадка|The truck is in the yard.|Грузовик во дворе.
gate|ворота|The gate is closed.|Ворота закрыты.
door|дверь|The door is locked.|Дверь заперта.
floor|пол|There is oil on the floor.|На полу масло.
workbench|верстак|The wrench is on the workbench.|Ключ на верстаке.
shelf|полка|Look on the top shelf.|Посмотрите на верхней полке.
box|коробка, ящик|The box is empty.|Коробка пустая.
bag|сумка, мешок|This is my tool bag.|Это моя сумка для инструментов.
key|ключ от замка|Where is the ignition key?|Где ключ зажигания?
phone|телефон|My phone is in the office.|Мой телефон в офисе.
manual|руководство, инструкция|Read the service manual.|Прочитайте руководство по обслуживанию.
diagram|схема|The diagram shows the pump.|На схеме показан насос.
label|этикетка, наклейка|The label shows the size.|На этикетке указан размер.
number|номер, число|What is the part number?|Какой номер у детали?
list|список|Check the parts list.|Проверьте список деталей.
service|техническое обслуживание|When is the next service?|Когда следующее техобслуживание?
work order|заказ-наряд|Read the work order first.|Сначала прочитайте заказ-наряд.
construction site|строительная площадка|The crane is at the construction site.|Кран на стройплощадке.
`);

  add("Безопасность", `
safe|безопасный|Is it safe to enter?|Входить безопасно?
danger|опасность|There is a danger of fire.|Есть опасность пожара.
warning|предупреждение|Read the warning on the label.|Прочитайте предупреждение на этикетке.
sign|знак, табличка|The sign says “Stop”.|На знаке написано «Стоп».
careful|осторожный, внимательный|Be careful on the stairs.|Будьте осторожны на лестнице.
dangerous|опасный|This area is dangerous.|Эта зона опасна.
helmet|каска, защитный шлем|Wear a helmet on site.|На стройплощадке носите каску.
gloves|перчатки|Where are my gloves?|Где мои перчатки?
goggles|закрытые защитные очки|Use goggles for splash protection.|Для защиты от брызг используйте закрытые очки.
safety glasses|защитные очки|Wear safety glasses here.|Здесь носите защитные очки.
boots|ботинки, сапоги|These boots have steel toes.|У этих ботинок стальные подноски.
earplugs|беруши|We use earplugs in this area.|В этой зоне мы используем беруши.
vest|жилет|Wear a bright vest.|Наденьте яркий жилет.
wear|носить (одежду, защиту)|You must wear safety boots.|Вы должны носить защитные ботинки.
guard|защитный кожух, ограждение|The belt guard is missing.|На ремне нет защитного кожуха.
barrier|ограждение, барьер|Stay behind the barrier.|Оставайтесь за ограждением.
exit|выход|Keep the exit clear.|Не загромождайте выход.
fire|огонь, пожар|There is a fire in the yard.|Во дворе пожар.
fire extinguisher|огнетушитель|Where is the fire extinguisher?|Где огнетушитель?
emergency|аварийная ситуация|Call for help in an emergency.|В аварийной ситуации зовите на помощь.
first aid kit|аптечка|The first aid kit is here.|Аптечка здесь.
wheel chock|противооткатный упор|This wheel chock is damaged.|Этот противооткатный упор повреждён.
jack stand|страховочная подставка под автомобиль|Check the rating on the jack stand.|Проверьте грузоподъёмность, указанную на подставке.
keep clear|держаться на расстоянии|Keep clear of the machine.|Держитесь подальше от машины.
do not touch|не трогать|Do not touch the hot pipe.|Не трогайте горячую трубу.
out of service|не эксплуатируется, выведен из работы|The lift is out of service.|Подъёмник выведен из эксплуатации.
`);

  add("Ручной инструмент", `
tool|инструмент|Which tool do I need?|Какой инструмент мне нужен?
toolbox|ящик для инструментов|The toolbox is under the bench.|Ящик для инструментов под верстаком.
wrench|гаечный ключ|I need a smaller wrench.|Мне нужен гаечный ключ поменьше.
adjustable wrench|разводной ключ|This adjustable wrench is too big.|Этот разводной ключ слишком большой.
torque wrench|динамометрический ключ|The torque wrench is in its case.|Динамометрический ключ в своём футляре.
socket|торцевая головка|This socket fits the nut.|Эта головка подходит к гайке.
ratchet|трещотка для головок|The ratchet has a short handle.|У трещотки короткая рукоятка.
extension|удлинитель для головок|I need a longer extension.|Мне нужен удлинитель подлиннее.
hex key|шестигранный ключ|This screw needs a hex key.|Для этого винта нужен шестигранный ключ.
screwdriver|отвёртка|I need a flat screwdriver.|Мне нужна плоская отвёртка.
pliers|плоскогубцы|The pliers are in the drawer.|Плоскогубцы в ящике.
hammer|молоток|The hammer has a wooden handle.|У молотка деревянная рукоятка.
mallet|киянка|This mallet has a rubber head.|У этой киянки резиновая головка.
file|напильник|The file has no handle.|У напильника нет рукоятки.
brush|щётка|Use a soft brush.|Используйте мягкую щётку.
vise|тиски|The vise is on the workbench.|Тиски на верстаке.
clamp|зажим, хомут|The hose clamp is loose.|Хомут шланга ослаб.
puller|съёмник|We need a bearing puller.|Нам нужен съёмник подшипников.
jack|домкрат|The jack is heavy.|Домкрат тяжёлый.
flashlight|ручной фонарь|My flashlight needs new batteries.|Для моего фонаря нужны новые батарейки.
tape measure|рулетка|Measure the length with a tape measure.|Измерьте длину рулеткой.
caliper|штангенциркуль|Measure the diameter with a digital caliper.|Измерьте диаметр цифровым штангенциркулем.
micrometer|микрометр|Check the shaft diameter with a micrometer.|Проверьте диаметр вала микрометром.
feeler gauge|измерительный щуп для зазоров|We measure the gap with a feeler gauge.|Мы измеряем зазор щупом.
multimeter|мультиметр|The multimeter shows twelve volts.|Мультиметр показывает двенадцать вольт.
funnel|воронка|Use a clean funnel.|Используйте чистую воронку.
drain pan|поддон для слива жидкости|The drain pan is full.|Поддон для слива заполнен.
rag|ветошь, тряпка|I need a clean rag.|Мне нужна чистая тряпка.
`);

  add("Детали и материалы", `
part|деталь|This part is missing.|Этой детали не хватает.
spare part|запасная часть|We have a spare part in stock.|У нас есть запасная часть на складе.
bolt|болт|This bolt is too short.|Этот болт слишком короткий.
nut|гайка|The nut is loose.|Гайка ослабла.
washer|шайба|There is a washer under the nut.|Под гайкой есть шайба.
screw|винт, шуруп|One screw is missing.|Одного винта не хватает.
thread|резьба|The thread is damaged.|Резьба повреждена.
stud|шпилька|The wheel stud is broken.|Колёсная шпилька сломана.
pin|палец, штифт|Check the bucket pin.|Проверьте палец ковша.
cotter pin|шплинт|We need a new cotter pin.|Нам нужен новый шплинт.
clip|скоба, фиксатор|This clip holds the cable.|Этот фиксатор удерживает кабель.
bearing|подшипник|The bearing is noisy.|Подшипник шумит.
bushing|втулка|The bushing is worn.|Втулка изношена.
shaft|вал|The shaft is bent.|Вал погнут.
spring|пружина|The spring is broken.|Пружина сломана.
bracket|кронштейн|The bracket holds the tank.|Кронштейн удерживает бак.
cover|крышка, кожух|The cover has two bolts.|У крышки два болта.
housing|корпус детали или узла|The housing has a crack.|В корпусе трещина.
gasket|прокладка|The gasket goes between the two surfaces.|Прокладка ставится между двумя поверхностями.
seal|уплотнение|This seal keeps oil inside.|Это уплотнение удерживает масло внутри.
O-ring|уплотнительное кольцо круглого сечения|The O-ring is damaged.|Уплотнительное кольцо повреждено.
chain|цепь|The chain is rusty.|Цепь ржавая.
hole|отверстие|The hole is too small.|Отверстие слишком маленькое.
metal|металл|This cover is made of metal.|Эта крышка сделана из металла.
steel|сталь|The frame is made of steel.|Рама изготовлена из стали.
rubber|резина|This seal is made of rubber.|Это уплотнение из резины.
plastic|пластик|The cap is made of plastic.|Крышка сделана из пластика.
grease|пластичная смазка|Which grease do we need?|Какая пластичная смазка нам нужна?
`);

  add("Грузовики и спецтехника", `
machine|машина, механизм|This machine is heavy.|Эта машина тяжёлая.
equipment|оборудование, техника|The equipment is new.|Оборудование новое.
vehicle|транспортное средство|One vehicle is at the gate.|У ворот стоит одно транспортное средство.
truck|грузовик|The truck has three axles.|У грузовика три оси.
van|фургон|The van carries tools.|Фургон перевозит инструменты.
dump truck|самосвал|The dump truck carries sand.|Самосвал перевозит песок.
tractor|трактор, тягач|The tractor pulls a trailer.|Трактор тянет прицеп.
trailer|прицеп|The trailer is empty.|Прицеп пуст.
semi-trailer|полуприцеп|The semi-trailer has three axles.|У полуприцепа три оси.
excavator|экскаватор|The excavator is digging a trench.|Экскаватор роет траншею.
loader|погрузчик|The loader moves gravel.|Погрузчик перемещает гравий.
wheel loader|колёсный погрузчик|The wheel loader has a large bucket.|У колёсного погрузчика большой ковш.
backhoe loader|экскаватор-погрузчик|The backhoe loader has two buckets.|У экскаватора-погрузчика два ковша.
skid steer|мини-погрузчик с бортовым поворотом|The skid steer can turn in place.|Мини-погрузчик с бортовым поворотом может развернуться на месте.
bulldozer|бульдозер|The bulldozer pushes soil.|Бульдозер толкает грунт.
grader|грейдер|The grader levels the road.|Грейдер выравнивает дорогу.
road roller|дорожный каток|The road roller compacts asphalt.|Дорожный каток уплотняет асфальт.
crane|подъёмный кран|The crane lifts a beam.|Кран поднимает балку.
forklift|вилочный погрузчик|The forklift moves pallets.|Вилочный погрузчик перемещает поддоны.
concrete mixer|бетономешалка|The concrete mixer is on site.|Бетономешалка на стройплощадке.
cab|кабина|The cab has two seats.|В кабине два сиденья.
seat|сиденье|The seat is too low.|Сиденье слишком низко.
seat belt|ремень безопасности|Fasten your seat belt.|Пристегните ремень безопасности.
mirror|зеркало|The left mirror is cracked.|Левое зеркало треснуло.
windshield|лобовое стекло|The windshield is dirty.|Лобовое стекло грязное.
dashboard|приборная панель|Look at the dashboard.|Посмотрите на приборную панель.
frame|рама|Check the frame for cracks.|Проверьте, нет ли трещин на раме.
dump body|кузов самосвала|The dump body is empty.|Кузов самосвала пуст.
attachment|навесное оборудование|Which attachment do we need?|Какое навесное оборудование нам нужно?
boom|стрела|The excavator boom is long.|У экскаватора длинная стрела.
stick|рукоять экскаватора|The stick connects the boom to the bucket.|Рукоять соединяет стрелу с ковшом.
bucket|ковш|The bucket is full of sand.|Ковш полон песка.
tooth|зуб, зубец|A bucket tooth is missing.|У ковша не хватает зуба.
blade|отвал|The bulldozer blade is wide.|У бульдозера широкий отвал.
outrigger|выносная опора|The crane has a damaged outrigger.|У крана повреждена выносная опора.
track|гусеница|The left track is loose.|Левая гусеница слабо натянута.
sprocket|звёздочка, ведущее колесо гусеницы|The sprocket drives the track.|Звёздочка приводит гусеницу в движение.
track roller|опорный каток гусеницы|This track roller is worn.|Этот опорный каток изношен.
`);

  add("Двигатель и охлаждение", `
engine|двигатель|The engine will not start.|Двигатель не запускается.
diesel|дизельное топливо|This truck runs on diesel.|Этот грузовик работает на дизельном топливе.
fuel|топливо|We need more fuel.|Нам нужно больше топлива.
oil|масло|The engine needs oil.|Двигателю нужно масло.
air|воздух|The engine needs clean air.|Двигателю нужен чистый воздух.
water|вода|There is water in the fuel.|В топливе вода.
filter|фильтр|When did you change the filter?|Когда вы меняли фильтр?
air filter|воздушный фильтр|Where is the air filter?|Где воздушный фильтр?
fuel filter|топливный фильтр|We need a new fuel filter.|Нам нужен новый топливный фильтр.
oil filter|масляный фильтр|The oil filter is on the left.|Масляный фильтр слева.
dipstick|щуп уровня масла|The dipstick has two marks.|На щупе уровня масла две метки.
oil pan|масляный поддон двигателя|The oil pan has a dent.|На масляном поддоне вмятина.
cylinder head|головка блока цилиндров|The cylinder head is on the bench.|Головка блока цилиндров на верстаке.
piston|поршень|The piston moves inside the cylinder.|Поршень движется внутри цилиндра.
crankshaft|коленчатый вал|The crankshaft turns.|Коленчатый вал вращается.
camshaft|распределительный вал|The camshaft controls the valves.|Распределительный вал управляет клапанами.
connecting rod|шатун|The connecting rod links the piston to the crankshaft.|Шатун соединяет поршень с коленчатым валом.
injector|форсунка|The injector sprays fuel.|Форсунка распыляет топливо.
turbocharger|турбокомпрессор|The turbocharger compresses air.|Турбокомпрессор сжимает воздух.
exhaust|выхлоп, отработавшие газы|Engine exhaust is dangerous.|Выхлопные газы двигателя опасны.
muffler|глушитель|The muffler reduces noise.|Глушитель снижает шум.
belt|ремень привода|The belt drives the fan.|Ремень приводит в движение вентилятор.
pulley|шкив|The belt runs over the pulley.|Ремень проходит по шкиву.
coolant|охлаждающая жидкость|The coolant level is low.|Уровень охлаждающей жидкости низкий.
radiator|радиатор|Air flows through the radiator.|Воздух проходит через радиатор.
fan|вентилятор|The fan is spinning.|Вентилятор вращается.
thermostat|термостат|The thermostat is stuck open.|Термостат заклинило в открытом положении.
water pump|насос охлаждающей жидкости, помпа|The water pump moves coolant.|Помпа обеспечивает циркуляцию охлаждающей жидкости.
cap|крышка, пробка|Do not open the radiator cap when hot.|Не открывайте крышку горячего радиатора.
idle|холостой ход|The engine shakes at idle.|На холостом ходу двигатель трясётся.
`);

  add("Гидравлика", `
hydraulics|гидравлика|The loader uses hydraulics to lift the bucket.|Погрузчик поднимает ковш с помощью гидравлики.
hydraulic oil|гидравлическое масло|Check the hydraulic oil level.|Проверьте уровень гидравлического масла.
fluid|жидкость|What type of fluid is this?|Что это за жидкость?
tank|бак|The tank is almost empty.|Бак почти пуст.
reservoir|резервуар, бачок|The reservoir holds hydraulic oil.|В резервуаре находится гидравлическое масло.
pump|насос|The pump moves fluid.|Насос перекачивает жидкость.
motor|мотор|The hydraulic motor turns the drum.|Гидромотор вращает барабан.
cylinder|цилиндр|The hydraulic cylinder lifts the boom.|Гидроцилиндр поднимает стрелу.
rod|шток, стержень|The cylinder rod has a scratch.|На штоке цилиндра царапина.
valve|клапан|This valve controls the flow.|Этот клапан регулирует поток.
relief valve|предохранительный клапан|The relief valve limits the pressure.|Предохранительный клапан ограничивает давление.
check valve|обратный клапан|A check valve lets oil flow one way.|Обратный клапан пропускает масло в одну сторону.
control valve|управляющий клапан, гидрораспределитель|The control valve directs oil to the cylinder.|Гидрораспределитель направляет масло в цилиндр.
hose|гибкий шланг, рукав|The hose is leaking.|Шланг протекает.
pipe|труба, жёсткий трубопровод|This pipe is made of steel.|Эта труба изготовлена из стали.
line|магистраль, линия|This line carries oil to the tank.|По этой магистрали масло поступает в бак.
return line|сливная магистраль|The return line leads to the tank.|Сливная магистраль ведёт в бак.
fitting|фитинг, соединительная деталь|The fitting is damaged.|Фитинг повреждён.
coupling|соединительная муфта|The coupling joins two hoses.|Муфта соединяет два рукава.
port|присоединительное отверстие, порт|This port is marked A.|Этот порт помечен буквой A.
inlet|вход, впускное отверстие|The pump inlet is on the left.|Вход насоса слева.
outlet|выходное отверстие|Oil leaves through the outlet.|Масло выходит через выходное отверстие.
pressure|давление|The pressure is rising.|Давление растёт.
flow|поток жидкости|The arrow shows the direction of flow.|Стрелка показывает направление потока.
flow rate|расход жидкости|We measure flow rate in liters per minute.|Мы измеряем расход жидкости в литрах в минуту.
pressure gauge|манометр|The pressure gauge shows 40 bar.|Манометр показывает 40 бар.
level|уровень|Check the oil level.|Проверьте уровень масла.
lever|рычаг|This lever controls the boom.|Этот рычаг управляет стрелой.
joystick|джойстик, рукоятка управления|The joystick is on the right.|Джойстик справа.
accumulator|гидроаккумулятор|The accumulator can stay under pressure.|Гидроаккумулятор может оставаться под давлением.
under pressure|под давлением|The hose is still under pressure.|Рукав всё ещё под давлением.
`);

  add("Трансмиссия и ходовая часть", `
transmission|коробка передач, трансмиссия|The transmission is automatic.|Коробка передач автоматическая.
clutch|сцепление|The clutch is slipping.|Сцепление пробуксовывает.
gear|передача, шестерня|The truck is in first gear.|На грузовике включена первая передача.
neutral|нейтральное положение|The gear lever is in neutral.|Рычаг переключения передач в нейтральном положении.
reverse|задний ход|The truck is in reverse.|На грузовике включена передача заднего хода.
driveshaft|карданный вал|The driveshaft is out of balance.|Карданный вал разбалансирован.
differential|дифференциал|The differential lets the wheels turn at different speeds.|Дифференциал позволяет колёсам вращаться с разной скоростью.
axle|ось, мост автомобиля|The rear axle is leaking oil.|Из заднего моста течёт масло.
wheel|колесо|The front wheel is damaged.|Переднее колесо повреждено.
hub|ступица|The wheel hub is hot.|Ступица колеса горячая.
rim|обод колеса|The rim is bent.|Обод колеса погнут.
tire|шина|The tire is flat.|Шина спущена.
tread|протектор шины|The tread is worn.|Протектор изношен.
sidewall|боковина шины|The sidewall has a cut.|На боковине шины порез.
tire pressure|давление в шине|The tire pressure is low.|Давление в шине низкое.
suspension|подвеска|The suspension makes a noise.|Из подвески доносится шум.
leaf spring|листовая рессора|The leaf spring is cracked.|Рессора треснула.
shock absorber|амортизатор|The shock absorber is leaking.|Амортизатор течёт.
steering|рулевое управление|The steering feels heavy.|Руль поворачивается с трудом.
steering wheel|рулевое колесо, руль|The steering wheel shakes.|Руль дрожит.
tie rod|рулевая тяга|The tie rod is bent.|Рулевая тяга погнута.
`);

  add("Тормоза и пневматика", `
brake|тормоз|The left brake is hot.|Левый тормоз горячий.
pedal|педаль|The pedal is stuck.|Педаль застряла.
brake pedal|педаль тормоза|The brake pedal feels soft.|Педаль тормоза кажется мягкой.
parking brake|стояночный тормоз|The parking brake is on.|Стояночный тормоз включён.
brake pad|тормозная колодка дискового тормоза|This brake pad is worn.|Эта тормозная колодка изношена.
brake shoe|колодка барабанного тормоза|The brake shoe is damaged.|Колодка барабанного тормоза повреждена.
brake disc|тормозной диск|The brake disc has a crack.|На тормозном диске трещина.
brake drum|тормозной барабан|The brake drum is hot.|Тормозной барабан горячий.
brake caliper|тормозной суппорт|The brake caliper is stuck.|Тормозной суппорт заклинило.
brake fluid|тормозная жидкость|The brake fluid level is low.|Уровень тормозной жидкости низкий.
air brake|пневматический тормоз|This truck has an air brake system.|На этом грузовике пневматическая тормозная система.
compressor|компрессор|The compressor supplies air.|Компрессор подаёт воздух.
air tank|воздушный ресивер, баллон|The air tank stores compressed air.|В ресивере хранится сжатый воздух.
air dryer|осушитель воздуха|The air dryer removes moisture.|Осушитель воздуха удаляет влагу.
brake chamber|тормозная камера|The brake chamber has an air leak.|Из тормозной камеры выходит воздух.
air pressure|давление воздуха|The air pressure is too low.|Давление воздуха слишком низкое.
`);

  add("Электрика", `
battery|аккумуляторная батарея|The battery is low.|Заряд аккумулятора низкий.
terminal|клемма|The positive terminal has a plus sign.|На положительной клемме стоит знак плюса.
wire|провод|The red wire is broken.|Красный провод оборван.
cable|кабель, трос|This cable goes to the battery.|Этот кабель идёт к аккумулятору.
connector|электрический разъём|The connector is wet.|Разъём мокрый.
wiring|электропроводка|The wiring is damaged.|Проводка повреждена.
wiring diagram|электрическая схема соединений|Find the relay on the wiring diagram.|Найдите реле на электрической схеме.
fuse|плавкий предохранитель|The fuse has blown.|Предохранитель перегорел.
relay|реле|The relay clicks.|Реле щёлкает.
switch|выключатель, переключатель|The switch is next to the display.|Выключатель рядом с дисплеем.
button|кнопка|The button is stuck.|Кнопка застряла.
sensor|датчик|The sensor measures temperature.|Датчик измеряет температуру.
starter|стартер|The starter does not turn.|Стартер не вращается.
alternator|автомобильный генератор|The alternator charges the battery.|Генератор заряжает аккумулятор.
ignition|зажигание|The ignition is off.|Зажигание выключено.
circuit|электрическая цепь|The circuit is open.|Цепь разомкнута.
voltage|напряжение|The voltage is too low.|Напряжение слишком низкое.
current|электрический ток|Current flows through the wire.|По проводу течёт ток.
resistance|электрическое сопротивление|We measure resistance in ohms.|Мы измеряем сопротивление в омах.
power|электропитание, мощность|The display has no power.|На дисплей не поступает питание.
ground|масса автомобиля|The black wire goes to ground.|Чёрный провод подключён к массе.
bulb|лампочка|We need a new bulb.|Нам нужна новая лампочка.
headlight|передняя фара|The left headlight is out.|Левая фара не горит.
warning light|контрольная лампа предупреждения|A red warning light is on.|Горит красная сигнальная лампа.
display|дисплей, экран|The display shows a code.|На дисплее отображается код.
short circuit|короткое замыкание|There is a short circuit in the wiring.|В проводке короткое замыкание.
`);

  add("Неисправности и признаки", `
problem|проблема|What is the problem?|В чём проблема?
fault|неисправность|We found a fault in the wiring.|Мы обнаружили неисправность в проводке.
fault code|код неисправности|Write down the fault code.|Запишите код неисправности.
cause|причина|We do not know the cause yet.|Мы пока не знаем причину.
symptom|признак неисправности|What was the first symptom?|Каким был первый признак неисправности?
failure|отказ, выход из строя|The report mentions a pump failure.|В отчёте говорится об отказе насоса.
breakdown|поломка|We had a breakdown on the road.|В дороге у нас случилась поломка.
damage|повреждение|Check the hose for damage.|Проверьте, нет ли повреждений шланга.
leak|утечка, течь|There is a leak near the pump.|Рядом с насосом течь.
oil leak|утечка масла|The driver reported an oil leak.|Водитель сообщил об утечке масла.
crack|трещина|I see a crack in the frame.|Я вижу трещину в раме.
dent|вмятина|There is a dent in the door.|На двери вмятина.
scratch|царапина|There is a scratch on the rod.|На штоке царапина.
rust|ржавчина|There is rust on the bolts.|На болтах ржавчина.
dirt|грязь|Keep dirt out of the tank.|Не допускайте попадания грязи в бак.
dust|пыль|There is dust on the filter.|На фильтре пыль.
smoke|дым|I see white smoke.|Я вижу белый дым.
smell|запах|There is a smell of fuel.|Пахнет топливом.
noise|шум|Where is the noise coming from?|Откуда доносится шум?
knock|стук|I hear a knock in the engine.|Я слышу стук в двигателе.
rattle|дребезжание|There is a rattle under the cab.|Под кабиной что-то дребезжит.
squeal|визг, резкий скрип|I hear a squeal when I brake.|При торможении я слышу резкий скрип.
hiss|шипение|I hear a hiss near the tank.|Я слышу шипение возле бака.
vibration|вибрация|I feel a vibration in the seat.|Я чувствую вибрацию сиденья.
play|люфт|There is too much play in the joint.|В шарнире слишком большой люфт.
loose|ослабленный, неплотно закреплённый|The bolt is loose.|Болт ослаб.
tight|плотно затянутый, тугой|The nut is tight.|Гайка затянута туго.
broken|сломанный|The handle is broken.|Ручка сломана.
worn|изношенный|The belt is worn.|Ремень изношен.
bent|погнутый|The rod is bent.|Шток погнут.
stuck|заклинивший, застрявший|The valve is stuck.|Клапан заклинило.
clogged|забитый, засорённый|The filter is clogged.|Фильтр засорён.
missing|отсутствующий, недостающий|One bolt is missing.|Одного болта не хватает.
flat tire|спущенная шина|The truck has a flat tire.|У грузовика спущена шина.
overheat|перегреваться|Does the engine overheat?|Двигатель перегревается?
stall|глохнуть (о двигателе)|Does the engine stall at idle?|Двигатель глохнет на холостом ходу?
slip|проскальзывать, пробуксовывать|A loose belt can slip.|Слабо натянутый ремень может проскальзывать.
shake|трястись, дрожать|Does the cab shake?|Кабина трясётся?
`);

  add("Повседневная жизнь", `
home|дом, домой|I go home after work.|После работы я иду домой.
house|дом, здание|My house is near the park.|Мой дом рядом с парком.
room|комната|The room is warm.|В комнате тепло.
table|стол|Put the box on the table.|Поставьте коробку на стол.
chair|стул|Is this chair free?|Этот стул свободен?
window|окно|Can I open the window?|Можно открыть окно?
bed|кровать|The bag is under the bed.|Сумка под кроватью.
family|семья|My family lives here.|Моя семья живёт здесь.
friend|друг, подруга|My friend is a driver.|Мой друг водитель.
address|адрес|What is the address?|Какой адрес?
city|город|I live in a small city.|Я живу в небольшом городе.
street|улица|What street is this?|Что это за улица?
road|дорога|The road is closed.|Дорога закрыта.
bus|автобус|When is the next bus?|Когда следующий автобус?
bus stop|автобусная остановка|Where is the bus stop?|Где автобусная остановка?
ticket|билет|I need a ticket.|Мне нужен билет.
shop|магазин|The shop is open.|Магазин открыт.
price|цена|What is the price?|Какая цена?
money|деньги|I have enough money.|У меня достаточно денег.
cash|наличные|Can I pay in cash?|Можно заплатить наличными?
card|карта, карточка|I can pay by card.|Я могу заплатить картой.
food|еда|Where can I buy food?|Где можно купить еду?
breakfast|завтрак|I have breakfast at seven.|Я завтракаю в семь.
lunch|обед|It is time for lunch.|Пора обедать.
dinner|ужин|We have dinner at home.|Мы ужинаем дома.
tea|чай|Would you like some tea?|Хотите чаю?
coffee|кофе|I drink coffee in the morning.|Я пью кофе утром.
bread|хлеб|We need some bread.|Нам нужен хлеб.
milk|молоко|I like tea with milk.|Я люблю чай с молоком.
cup|чашка|I would like a cup of tea.|Я хотел бы чашку чая.
bottle|бутылка|Take a bottle of water.|Возьмите бутылку воды.
restroom|туалет|Where is the restroom?|Где туалет?
doctor|врач|I need a doctor.|Мне нужен врач.
hand|кисть руки, рука|My hand hurts.|У меня болит рука.
eye|глаз|I have dust in my eye.|Мне в глаз попала пыль.
back|спина|My back hurts.|У меня болит спина.
tired|уставший|I am too tired to drive.|Я слишком устал, чтобы вести машину.
`);

  add("Крепёж, посадки и подшипники", `
thread pitch|шаг резьбы|These bolts have a different thread pitch.|У этих болтов разный шаг резьбы.
retaining ring|стопорное кольцо|The retaining ring sits in a groove.|Стопорное кольцо стоит в канавке.
pivot pin|палец шарнира|There is play at the pivot pin.|В соединении с пальцем шарнира есть люфт.
rolling bearing|подшипник качения|A rolling bearing can have balls or rollers.|В подшипнике качения могут быть шарики или ролики.
ball bearing|шариковый подшипник|This ball bearing has two rows of balls.|В этом шариковом подшипнике два ряда шариков.
shaft key|шпонка вала|The shaft key fits into this slot.|Шпонка вала входит в этот паз.
splines|шлицы|I found wear on the splines.|Я обнаружил износ шлицев.
shaft seal|сальник вала|There is oil around the shaft seal.|Вокруг сальника вала видно масло.
grease fitting|пресс-маслёнка|The grease fitting on this joint is missing.|На этом шарнире нет пресс-маслёнки.
hex bolt|болт с шестигранной головкой|The drawing shows a hex bolt and two washers.|На чертеже показаны болт с шестигранной головкой и две шайбы.
hex nut|шестигранная гайка|This hex nut has a damaged thread.|У этой шестигранной гайки повреждена резьба.
spur gear|прямозубая цилиндрическая шестерня|The teeth on this spur gear are straight.|Зубья этой цилиндрической шестерни прямые.
`);

  add("Ключи, съёмники и измерения", `
open-end wrench|рожковый ключ|The open-end wrench has two flat jaws.|У рожкового ключа две плоские губки.
box-end wrench|накидной ключ|A box-end wrench goes all the way around the nut.|Накидной ключ охватывает гайку со всех сторон.
combination wrench|комбинированный ключ|One end of this combination wrench is open.|У этого комбинированного ключа с одной стороны открытый зев.
breaker bar|силовой вороток|Is the long breaker bar in the tool cart?|Длинный силовой вороток в тележке с инструментом?
combination pliers|пассатижи|Can you pass me the combination pliers?|Можете передать мне пассатижи?
bearing puller|съёмник подшипников|Our bearing puller has three arms.|У нашего съёмника подшипников три лапы.
bench vise|слесарные тиски|The bench vise is on the left side of the workbench.|Слесарные тиски стоят слева на верстаке.
dial indicator|индикатор часового типа|The needle on the dial indicator moved slightly.|Стрелка индикатора часового типа немного сдвинулась.
`);

  add("Дизель и его детали", `
diesel engine|дизельный двигатель|The diesel engine is hard to start when cold.|Холодный дизельный двигатель трудно запустить.
cylinder block|блок цилиндров|The engine number is on the cylinder block.|Номер двигателя находится на блоке цилиндров.
cylinder liner|гильза цилиндра двигателя|I can see scratches inside the cylinder liner.|Я вижу царапины внутри гильзы цилиндра.
engine piston|поршень двигателя|The engine piston moves up and down in the cylinder.|Поршень двигателя движется в цилиндре вверх и вниз.
piston ring|поршневое кольцо|The top piston ring is broken.|Верхнее поршневое кольцо сломано.
flywheel|маховик|The flywheel is bolted to the crankshaft.|Маховик прикреплён болтами к коленвалу.
intake valve|впускной клапан|Air enters the cylinder through the intake valve.|Воздух поступает в цилиндр через впускной клапан.
exhaust valve|выпускной клапан|Hot gas leaves through the exhaust valve.|Горячий газ выходит через выпускной клапан.
timing drive|привод газораспределительного механизма|This timing drive uses gears instead of a belt.|В этом приводе ГРМ вместо ремня используются шестерни.
serpentine belt|поликлиновой ремень привода агрегатов|The serpentine belt runs over several pulleys.|Поликлиновой ремень огибает несколько шкивов.
charge air cooler|охладитель наддувочного воздуха, интеркулер|The charge air cooler is in front of the radiator.|Интеркулер находится перед радиатором.
intake manifold|впускной коллектор|The intake manifold supplies air to all six cylinders.|Впускной коллектор подаёт воздух во все шесть цилиндров.
exhaust manifold|выпускной коллектор|There is black soot near the exhaust manifold.|Возле выпускного коллектора видна чёрная сажа.
high-pressure fuel pump|топливный насос высокого давления, ТНВД|The high-pressure fuel pump feeds the fuel rail.|Топливный насос высокого давления подаёт топливо в рампу.
common rail|общая топливная рампа|The common rail supplies fuel to the injectors.|Общая топливная рампа подаёт топливо к форсункам.
fuel injector|топливная форсунка|Which cylinder has the new fuel injector?|В каком цилиндре стоит новая топливная форсунка?
engine oil pump|масляный насос двигателя|The engine oil pump draws oil from the sump.|Масляный насос двигателя забирает масло из поддона.
oil dipstick|масляный щуп (два слова)|The oil dipstick has a yellow handle.|У масляного щупа жёлтая ручка.
`);

  add("Охлаждение, запуск и проводка", `
coolant radiator|радиатор охлаждающей жидкости|The coolant radiator has a wet patch at the bottom.|Внизу на радиаторе охлаждающей жидкости есть мокрое пятно.
engine radiator|радиатор охлаждения двигателя|Mud covers the front of the engine radiator.|Передняя поверхность радиатора двигателя покрыта грязью.
cooling fan|вентилятор охлаждения|The cooling fan can start without warning.|Вентилятор охлаждения может запуститься без предупреждения.
expansion tank|расширительный бачок|The level in the expansion tank is below the lower mark.|Уровень в расширительном бачке ниже нижней отметки.
starter motor|стартер, пусковой электродвигатель|The starter motor turns slowly in the morning.|По утрам стартер крутит медленно.
starter battery|стартерная аккумуляторная батарея|How old is the starter battery?|Сколько лет стартерному аккумулятору?
electronic control unit|электронный блок управления, ЭБУ|The scanner cannot connect to the electronic control unit.|Сканер не может подключиться к электронному блоку управления.
wiring harness|жгут проводов|The wiring harness rubs against a bracket.|Жгут проводов трётся о кронштейн.
automotive relay|автомобильное реле|This automotive relay has five pins.|У этого автомобильного реле пять выводов.
blade fuse|ножевой предохранитель|The blade fuse has two flat contacts.|У ножевого предохранителя два плоских контакта.
`);

  add("Гидравлика · бак, насос и линии", `
hydraulic system|гидравлическая система|The hydraulic system gets hot after an hour.|Через час гидросистема сильно нагревается.
hydraulic reservoir|бак гидросистемы|The hydraulic reservoir is behind the cab.|Гидробак находится за кабиной.
reservoir breather|сапун гидробака|Dust can block the reservoir breather.|Пыль может забить сапун гидробака.
sight gauge|визуальный указатель уровня|Can you see the oil level in the sight gauge?|Видите уровень масла в смотровом указателе?
suction line|всасывающая линия|The suction line runs from the tank to the pump.|Всасывающая линия идёт от бака к насосу.
hydraulic pump|гидравлический насос|The engine drives the hydraulic pump.|Двигатель приводит в действие гидронасос.
gear pump|шестерённый насос|Two gears turn inside this gear pump.|Внутри этого шестерённого насоса вращаются две шестерни.
axial piston pump|аксиально-поршневой насос|This axial piston pump can change its displacement.|У этого аксиально-поршневого насоса может меняться рабочий объём.
pressure line|напорная линия|The pressure line is red on this diagram.|На этой схеме напорная линия показана красным.
case drain line|линия дренажа корпуса|The case drain line carries oil back to the tank.|По линии дренажа корпуса масло возвращается в бак.
high-pressure hose|рукав высокого давления, РВД|Keep away from the damaged high-pressure hose.|Держитесь подальше от повреждённого рукава высокого давления.
hydraulic hose|гибкий рукав гидросистемы|The hydraulic hose is too close to the exhaust pipe.|Рукав гидросистемы проходит слишком близко к выхлопной трубе.
hydraulic tube|жёсткая гидравлическая трубка|The steel hydraulic tube has a dent.|На стальной гидравлической трубке есть вмятина.
quick coupling|быстроразъёмное соединение рукавов, БРС|The dust cap is missing from the quick coupling.|На быстроразъёмном соединении нет пылезащитного колпачка.
hydraulic filter|фильтр гидросистемы|The hydraulic filter was last changed in May.|Фильтр гидросистемы последний раз меняли в мае.
oil cooler|маслоохладитель|The oil cooler has bent fins.|У маслоохладителя погнуты рёбра.
flow meter|расходомер|The flow meter shows liters per minute.|Расходомер показывает литры в минуту.
`);

  add("Гидравлика · клапаны и цилиндры", `
directional control valve|гидрораспределитель|The directional control valve sends oil to either side of the piston.|Гидрораспределитель направляет масло по одну или другую сторону поршня.
spool|золотник распределителя|This spool has three positions.|У этого золотника три положения.
pressure relief valve|предохранительный клапан давления|The pressure relief valve limits the maximum pressure.|Предохранительный клапан ограничивает максимальное давление.
pressure reducing valve|редукционный клапан|The pressure reducing valve keeps the outlet pressure lower.|Редукционный клапан поддерживает пониженное давление на выходе.
flow restrictor|гидравлический дроссель|Oil passes through a small hole in this flow restrictor.|Масло проходит через маленькое отверстие в этом дросселе.
flow control valve|регулятор расхода|The flow control valve sets the speed of the cylinder.|Регулятор расхода задаёт скорость движения цилиндра.
pilot-operated check valve|гидрозамок, управляемый обратный клапан|Pilot pressure opens the pilot-operated check valve for reverse flow.|Управляющее давление открывает гидрозамок для обратного потока.
hydraulic cylinder|гидроцилиндр|The hydraulic cylinder lifts the boom slowly.|Гидроцилиндр медленно поднимает стрелу.
cylinder barrel|гильза гидроцилиндра|The inside of the cylinder barrel is smooth.|Внутренняя поверхность гильзы гидроцилиндра гладкая.
cylinder piston|поршень гидроцилиндра|The cylinder piston separates the two chambers.|Поршень гидроцилиндра разделяет две полости.
piston rod|шток гидроцилиндра|I see rust on the piston rod.|Я вижу ржавчину на штоке гидроцилиндра.
cap end chamber|поршневая полость гидроцилиндра|Oil fills the cap end chamber as the rod extends.|При выдвижении штока масло заполняет поршневую полость.
rod end chamber|штоковая полость гидроцилиндра|The rod end chamber is on the right in this picture.|На этом рисунке штоковая полость справа.
rod seal|манжета штока|There is a drop of oil near the rod seal.|Рядом с манжетой штока видна капля масла.
wiper seal|грязесъёмник штока|The wiper seal keeps dirt out of the cylinder.|Грязесъёмник не даёт грязи попасть в цилиндр.
hydraulic motor|гидромотор|A hydraulic motor turns the fan on this machine.|На этой машине вентилятор вращает гидромотор.
hydraulic accumulator|гидравлический аккумулятор (полное название)|The hydraulic accumulator can hold pressure after shutdown.|После остановки гидроаккумулятор может сохранять давление.
`);

  add("Передача момента и ходовая часть", `
truck frame|рама грузовика|The tank is attached to the truck frame.|Бак закреплён на раме грузовика.
frame rail|лонжерон рамы|There is a crack in the left frame rail.|В левом лонжероне рамы есть трещина.
clutch disc|ведомый диск сцепления|The old clutch disc has oil on it.|На старом ведомом диске сцепления есть масло.
release bearing|выжимной подшипник сцепления|Could the noise come from the release bearing?|Может ли шум исходить от выжимного подшипника?
gearbox|коробка передач|The gearbox makes a noise in third gear.|Коробка передач шумит на третьей передаче.
torque converter|гидротрансформатор|The torque converter sits between the engine and the transmission.|Гидротрансформатор находится между двигателем и коробкой передач.
transfer case|раздаточная коробка|The transfer case sends power to both axles.|Раздаточная коробка передаёт мощность на оба моста.
power take-off|коробка отбора мощности, КОМ|The power take-off drives the tipper pump.|Коробка отбора мощности приводит в действие насос подъёма кузова самосвала.
universal joint cross|крестовина карданного шарнира|The universal joint cross has four arms.|У крестовины карданного шарнира четыре шипа.
center support bearing|подвесной подшипник карданного вала|The rubber around the center support bearing is torn.|Резина вокруг подвесного подшипника порвана.
drive axle|ведущий мост|This truck has one drive axle.|У этого грузовика один ведущий мост.
final drive|главная передача моста|The final drive reduces speed and increases torque.|Главная передача снижает частоту вращения и увеличивает крутящий момент.
axle shaft|полуось|The axle shaft carries torque to the wheel.|Полуось передаёт крутящий момент на колесо.
wheel hub|ступица колеса|The right wheel hub is hotter than the left one.|Правая ступица колеса горячее левой.
air spring|пневмобаллон подвески|The left air spring loses air overnight.|Левый пневмобаллон подвески за ночь теряет воздух.
steering knuckle|поворотный кулак|The steering knuckle pivots as you steer.|При повороте руля поворотный кулак поворачивается.
kingpin|шкворень поворотного кулака|There is too much play in the kingpin bushings.|Во втулках шкворня слишком большой люфт.
`);

  add("Тормоза грузовика", `
air compressor|воздушный компрессор|The air compressor fills the air tanks slowly.|Воздушный компрессор медленно наполняет ресиверы.
foot brake valve|главный тормозной кран с педальным управлением|The foot brake valve is under the brake pedal.|Главный тормозной кран находится под педалью тормоза.
spring brake actuator|пружинный энергоаккумулятор тормоза|The spring brake actuator contains a powerful spring.|В пружинном энергоаккумуляторе тормоза стоит мощная пружина.
wheel speed sensor|датчик скорости вращения колеса|The cable to the wheel speed sensor is damaged.|Кабель датчика скорости вращения колеса повреждён.
disc brake|дисковый тормоз|The pads press against the disc in a disc brake.|В дисковом тормозе колодки прижимаются к диску.
`);

  add("Экскаватор и гусеничная ходовая часть", `
upper structure|поворотная платформа экскаватора|The cab is on the upper structure.|Кабина находится на поворотной платформе.
slewing bearing|опорно-поворотное устройство, ОПУ|The slewing bearing supports the upper structure.|ОПУ служит опорой для поворотной платформы.
swing drive|привод поворота платформы|The swing drive makes a noise when the cab turns left.|Привод поворота шумит, когда кабина поворачивается влево.
rotary manifold|центральный поворотный коллектор|Oil passes through the rotary manifold to the travel motors.|Через центральный поворотный коллектор масло поступает к гидромоторам хода.
counterweight|противовес|The counterweight is at the back of the excavator.|Противовес находится сзади экскаватора.
bucket tooth|зуб ковша|One bucket tooth is missing.|На ковше не хватает одного зуба.
bucket link|тяга ковша|The bucket link is bent.|Тяга ковша погнута.
quick hitch|быстросъём ковша|Does this bucket fit our quick hitch?|Этот ковш подходит к нашему быстросъёму?
undercarriage frame|ходовая рама|The undercarriage frame connects the two track frames.|Ходовая рама соединяет рамы двух гусеничных тележек.
crawler track|гусеница машины|The left crawler track is loose.|Левая гусеница ослабла.
track chain|гусеничная цепь|Several links in the track chain are worn.|В гусеничной цепи изношено несколько звеньев.
track shoe|башмак гусеницы|Two bolts are missing from this track shoe.|На этом башмаке гусеницы не хватает двух болтов.
drive sprocket|ведущая звёздочка|The teeth on the drive sprocket are sharp and worn.|Зубья ведущей звёздочки износились и стали острыми.
idler wheel|направляющее колесо гусеницы|The idler wheel guides the track chain.|Направляющее колесо ведёт гусеничную цепь.
carrier roller|поддерживающий каток|The carrier roller supports the top of the track.|Поддерживающий каток держит верхнюю ветвь гусеницы.
track adjuster|механизм натяжения гусеницы|The track adjuster may still be under pressure.|В механизме натяжения гусеницы ещё может сохраняться давление.
travel motor|гидромотор хода|The left travel motor turns more slowly than the right one.|Левый гидромотор хода вращается медленнее правого.
travel reduction gearbox|бортовой редуктор гусеничной машины|The travel reduction gearbox drives the sprocket.|Бортовой редуктор приводит во вращение ведущую звёздочку.
`);

  add("Передача смены · связи между событиями", `
while|пока, в то время как|The warning light came on while I was driving.|Пока я ехал, загорелась контрольная лампа.
as soon as|как только|Call me as soon as the parts arrive.|Позвоните мне, как только придут детали.
since|с какого-то момента, с тех пор как|The truck has been here since Monday.|Грузовик стоит здесь с понедельника.
although|хотя|The engine was hot although the fan was running.|Двигатель был горячим, хотя вентилятор работал.
unless|если не|Do not start work unless the supervisor is here.|Не начинайте работу, если мастера нет на месте.
so that|чтобы, для того чтобы|I wrote down the number so that you can order the part.|Я записал номер, чтобы вы могли заказать деталь.
as long as|пока, при условии что|I can stay as long as you need me.|Я могу остаться, пока я вам нужен.
once|как только, после того как|Once the report is ready, send me a copy.|Как только отчёт будет готов, пришлите мне копию.
even if|даже если|Report the leak even if it is small.|Сообщите об утечке, даже если она небольшая.
at first|сначала, поначалу|At first I thought the noise came from the engine.|Сначала я подумал, что шум идёт от двигателя.
after that|после этого|After that, the driver called the workshop.|После этого водитель позвонил в мастерскую.
in the end|в конце концов, в итоге|In the end, we found a loose wire.|В итоге мы нашли плохо закреплённый провод.
that is why|вот почему, поэтому|The hose is damaged. That is why the loader is out of service.|Рукав повреждён. Поэтому погрузчик выведен из работы.
both of them|оба, обе из них|I checked two fuses. Both of them were good.|Я проверил два предохранителя. Оба были исправны.
`);

  add("Передача смены · время и состояние работ", `
shift handover|передача смены|We have a shift handover at six.|В шесть у нас передача смены.
on the last shift|в прошлую смену|Who checked the truck on the last shift?|Кто проверял грузовик в прошлую смену?
on the next shift|в следующую смену|Marta will finish the report on the next shift.|Марта закончит отчёт в следующую смену.
at the start of the shift|в начале смены|The tank was full at the start of the shift.|В начале смены бак был полным.
by the end of the shift|к концу смены|We need the readings by the end of the shift.|Нам нужны показания к концу смены.
this morning|сегодня утром|I noticed the leak this morning.|Я заметил утечку сегодня утром.
an hour ago|час назад|The driver left an hour ago.|Водитель ушёл час назад.
for two hours|в течение двух часов, уже два часа|We have been here for two hours.|Мы здесь уже два часа.
at the moment|в данный момент, сейчас|The lift is in use at the moment.|Сейчас подъёмник занят.
already|уже|I have already checked the oil level.|Я уже проверил уровень масла.
still|всё ещё, до сих пор|We are still waiting for a new seal.|Мы всё ещё ждём новое уплотнение.
not yet|пока нет, ещё нет|Is the truck ready? Not yet.|Грузовик готов? Пока нет.
just|только что|The new filter has just arrived.|Новый фильтр только что пришёл.
so far|пока что, к настоящему моменту|So far, we have checked three machines.|Пока что мы проверили три машины.
`);
  add("Механика и коробки передач", `
diesel fuel|дизельное топливо|We need clean diesel fuel.|Нам нужно чистое дизельное топливо.
grease gun|смазочный шприц|Where is the grease gun?|Где смазочный шприц?
repair kit|ремонтный комплект|This repair kit has two seals.|В этом ремкомплекте два уплотнения.
fuel return line|обратная магистраль топлива|The fuel return line is wet.|Обратная топливная магистраль влажная.
free play|свободный ход|How much free play is there?|Какой здесь свободный ход?
wear groove|канавка от износа|I see a wear groove on the shaft.|Я вижу канавку от износа на валу.
scoring|задиры|There is scoring on the piston.|На поршне есть задиры.
air ingress|подсос воздуха|We suspect air ingress.|Мы подозреваем подсос воздуха.
internal leakage|внутренняя утечка|There may be internal leakage in the pump.|В насосе может быть внутренняя утечка.
bearing shell|вкладыш подшипника|The bearing shell is worn.|Вкладыш подшипника изношен.
crosshatch pattern|сетка хона|Can you see the crosshatch pattern?|Видна ли сетка хона?
blow-by gases|картерные газы|Where do the blow-by gases go?|Куда уходят картерные газы?
face runout|торцевое биение|The chart shows the face runout.|На графике показано торцевое биение.
input shaft|входной вал|The input shaft is turning.|Входной вал вращается.
output shaft|выходной вал|The output shaft turns slowly.|Выходной вал вращается медленно.
countershaft|промежуточный вал|The countershaft is below the main shaft.|Промежуточный вал расположен под главным валом.
synchronizer|синхронизатор|The synchronizer matches the speeds.|Синхронизатор выравнивает скорости.
shift fork|вилка переключения|Is the shift fork bent?|Вилка переключения погнута?
splitter|делитель КПП|This gearbox has a splitter.|У этой коробки есть делитель.
range gearbox|демультипликатор|The range gearbox is at the back.|Демультипликатор находится сзади.
planetary gear set|планетарная передача|This planetary gear set has three planet gears.|У этой планетарной передачи три сателлита.
clutch pack|пакет фрикционов|The clutch pack slips when the oil is hot.|Пакет фрикционов буксует, когда масло горячее.
`);
  window.vocabulary = vocabulary;
})();
