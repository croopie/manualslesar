(() => {
'use strict';
const aliases={
 'Рукав высокого давления':'рвд|шланг высокого давления|гидрошланг|рукава высокого давления',
 'Топливный насос высокого давления':'тнвд|насос тнвд|топливный насос',
 'Пресс-маслёнка':'тавотница|масленка|прессмасленка', 'Трещотка':'трещетка|трещоточный ключ',
 'Аккумуляторная батарея':'акб|аккумулятор','Топливная рампа':'common rail|рейка|коммон рейл',
 'Дизельный двигатель':'двс|мотор|движок|дизель', 'Карданный вал':'кардан',
 'Головка блока цилиндров':'гбц|голова двигателя|головка блока|головка двигателя',
 'Торцевая головка':'головка торцевая|головка под трещотку|головка на трещотку|головка для воротка',
 'Заливная горловина':'горловина|маслозаливная горловина|горловина бака|горловина радиатора|заливное отверстие|куда заливать масло',
 'Сальник вала':'сальник|течет масло|течет сальник|сопливит сальник|потек сальник|сальник сопливит',
 'Дизельное топливо':'солярка|дизтопливо|дт','Охлаждающая жидкость':'антифриз|ож|тосол',
 'Смазочный шприц':'шприц|шприц для смазки','Электрический разъём':'фишка|разъем|штекер',
 'Фитинг':'штуцер|переходник','Быстроразъёмное соединение':'брс|быстросъем|муфта',
 'Гидрораспределитель':'распределитель|гидроблок','Гидротрансформатор':'гдт|бублик',
 'Манжета штока':'потек шток|течет масло|течет цилиндр|потеет цилиндр',
 'Коробка передач':'кпп|коробка|мкпп|коробка передач|акпп|передача не включается',
 'Дисковый тормоз':'суппорт|тормозной диск','Турбокомпрессор':'турбина|турбонаддув',
 'Ремонтный комплект':'ремкомплект|набор уплотнений','Коробка отбора мощности':'ком|pto',
 'Сцепление':'буксует сцепление|сцепа','Выжимной подшипник':'выжимной',
 'Сапун гидробака':'сапун','Коленчатый вал':'коленвал','Распределительный вал':'распредвал'
};
const symptoms={
 fuel:'не заводится|не запускается|не заводится на холодную|трудно заводится|крутит но не заводится|дизель не заводится|двигатель не запускается|двигатель не заводится|плохо заводится|долго крутит',
 starter:'стартер еле крутит|медленно крутит|вяло крутит|стартер не крутит',
 fluid:'медленно поднимает|стрела медленно поднимается|поднимает медленно|не тянет гидравлика|медленный подъем|медленная гидравлика|медленно поднимается стрела',
 boost:'не тянет|нет тяги|пропала тяга|упала мощность|не хватает мощности',suspension:'стук|стучит подвеска|гремит подвеска',
 battery:'сел аккумулятор|сел акб|утечка тока',temp:'греется|кипит|перегрев|греется двигатель|перегревается мотор',
 airbrake:'мало воздуха|низкое давление воздуха|не накачивает воздух',filter:'подобрать фильтр|номер фильтра|артикул фильтра'
};
Object.assign(aliases,{
 'Электронный блок управления':'эбу|ecu|ecm|мозги',
 'Обратная магистраль топлива':'обратка|слив топлива',
 'Свободный ход':'люфт|ход педали',
 'Датчик скорости колеса':'абс|abs|датчик абс',
 'Гидроцилиндр':'гц|цилиндр стрелы|цилиндр подъема',
 'Гидронасос':'гидравлический насос|насос гидравлики',
 'Предохранительный клапан':'клапан сброса|relief valve',
 'Золотник':'золотник распределителя',
 'Подшипник качения':'подшипник|bearing',
 'Привод ГРМ':'грм|ремень грм|цепь грм',
 'Стартер':'пускач|starter motor',
 'Интеркулер':'охладитель наддува|intercooler',
 'Выносная опора':'лапа|аутригер',
 'Ведущая звёздочка':'звезда гусеницы',
 'Грязесъёмник':'пыльник штока',
 'Штуцер':'переходник|штуцер|фитинг',
 'Раздаточная коробка':'раздатка',
 'Полуось':'полуоси',
 'Гидрозамок':'управляемый обратный клапан'
});
symptoms.fuel+='|крутит но не схватывает|не заводится после стоянки|won’t start|crank no start';
symptoms.starter+='|не крутит стартер|стартер щелкает|slow cranking|no crank';
symptoms.fluid+='|не поднимается стрела|стрела не поднимает|медленный подъем стрелы|стрела не идет вверх|boom will not lift';
symptoms.boost+='|плохо тянет|потеря мощности|падает тяга|loss of power|low power|no power';
symptoms.airbrake+='|не набирает воздух|air pressure low';
symptoms.battery+='|садится батарея|акб разряжается|battery drain';
symptoms.temp+='|кипит антифриз|overheating';
// Search synonyms belong to the observation, not to a diagnosis. Only use an
// alias when the corresponding field card is actually in the current catalogue.
const guideAliases={
 'no-crank':'стартер молчит|не крутит стартер|стартер не крутит|нет прокрутки|реле щелкает стартер молчит|no crank',
 'diesel-no-start':'крутит но не схватывает|мотор крутится но не заводится|есть прокрутка нет пуска',
 'breather-oil':'давит через сапун|кидает масло из сапуна|сапун гонит масло|давит масло из сапуна',
 'engine-hot':'мотор кипит|движок закипел|закипел двигатель|греется двс',
 'coolant-out':'гонит антифриз из расширительного бачка|из бачка давит антифриз|выбрасывает тосол из бачка',
 'reverse-hot':'на горячую пропадает задняя|задняя пропадает после прогрева|на горячую нет заднего хода',
 'gear-kick':'пинается коробка|пинается кпп|коробка пинается|толчок при переключении',
 'clutch-jerk':'дергается при трогании|трогается рывками|дергается когда трогаюсь',
 'loader-no-drive':'погрузчик не едет|погрузчик не трогается|нет хода у погрузчика',
 'boom-dead':'стрела не поднимается|не поднимает стрелу|нет подъема стрелы|стрела не идет вверх',
 'hose-leak':'потек шланг|шланг потек|течет рукав|рвд течет|шланг сопливит',
 'hose-burst':'рвд порвало|лопнул рукав|порвался гидрошланг|прорвало шланг|разорвало рвд',
 'brakes-weak':'тормоза плохо держат|слабо тормозит|тормоза пропали|плохо тормозит',
 'oil-filter-leak':'течет из под фильтра|капает из под масляного фильтра|фильтр в масле',
 'truck-pull':'потащило в сторону|машину тянет в сторону|машину уводит|тянет при торможении',
 'travel-pull':'уводит экскаватор|гусеницу тянет в сторону'
};
const norm=value=>String(value??'').toLowerCase().replace(/ё/g,'е').replace(/['’]/g,'')
  .replace(/[^а-яa-z0-9]+/g,' ').trim();
const phrase=(s,q)=>(' '+s+' ').includes(' '+q+' ');
const stops=new Set('в на от для по при про под за с из и как что у к а но или о чем почему может быть my the a an of is at to on with does do'.split(' '));
// Collapse a restricted vocabulary of workshop inflections. Codes and numbers remain exact.
const forms=[
 ['стартер','стартер','starter'],['аккумулятор','аккум','акб','батаре','batter'],
 ['двигатель','двигател','движок','двс','мотор','engine'],['дизель','дизел','diesel'],
 ['кпп','коробк','коробок','коробоч','акпп','мкпп','кпп','gearbox','transmission'],
 ['буксует','буксу','буксов','пробукс','проскальз','slip'],['сцепление','сцеплен','сцепа','clutch'],
 ['рукав','гидрошланг','шланг','рукав','рвд','hose'],['насос','насос','pump'],
 ['подшипник','подшипник','подшибник','подшипн','bearing'],['гидравлика','гидравл','hydraulic'],
 ['цилиндр','гидроцилиндр','цилиндр','cylinder'],['стрела','стрел','boom'],
 ['подъем','поднима','подня','подним','подъем','подьем','поднял','lift','rais'],
 ['опускание','опуска','опуст','пада','провиса','оседа','drop','sink','lower'],
 ['пуск','заводит','завел','завести','заводя','запус','запуск','запуст','схватыв','start'],
 ['поворот','враща','проворач','крут','crank','turn'],['щелчок','щелк','щелч','click'],
 ['увод','увод','увел','потащил','стаскива','заносит','сносит'],
 ['разрыв','рванул','лопнул','разорва','порва','прорва','лопает','порвало','burst'],
 ['задняя','задн','реверс','reverse'],
 ['рывок','рывк','рывок','пина','дерга','дернул','толч','jerk'],
 ['тяга','тяга','тягу','тяги','тяге','тягой','тян','тяну','мощност','мощн','power','pull'],
 ['масло','масл','oil'],['давление','давлен','pressure'],['утечка','теч','утеч','протеч','протек','потек','потеет','подтек','капает','соплив','текут','leak','drip'],
 ['медленно','медлен','вял','долго','слаб','еле','slow','weak'],['греется','греет','нагрева','кипит','закипа','перегрев','overheat'],
 ['тормоз','тормоз','brak'],['воздух','воздуш','воздух','air'],['топливо','топлив','соляр','дизтоплив','fuel'],
 ['шум','шум','гудит','гудел','гул','воет','подвыв','вой','noise','noisy','whin'],
 ['стук','стук','стуч','грем','бряк','knock','rattle'],['фильтр','фильтр','filter'],
 ['разъем','разъем','фишк','штекер','connector'],['сальник','сальник','seal'],
 ['распределитель','гидрораспредел','распределител'],['шток','шток'],['антифриз','антифриз','охлаждайк','тосол','coolant'],
 ['горячий','горяч','прогр','нагрел','hot','warm'],['холодный','холод','cold'],
 ['не','нет','отказ','no','never','not','wont','doesnt','dont','cannot','cant','isnt']
];
const stems=new Map();
function stem(word){
 if(stems.has(word))return stems.get(word);
 let value=word;
 for(const [root,...prefixes] of forms){
   if(prefixes.some(p=>word===p||(p.length>=3&&word.startsWith(p)))){value=root;break}
 }
 if(value===word&&word.length>5&&/^[а-я]+$/.test(word)){
   const short=word.replace(/(ами|ями|ого|ему|ому|ыми|ими|ов|ев|ей|ах|ях|ам|ям|ом|ем|ой|ий|ый|ые|ая|яя|ое|ую|ия|ии|ие|ию|а|я|е|и|ы|у|ю|ь)$/,'');
   if(short.length>=4)value=short;
 }
 if(stems.size>=18000)stems.clear();
 stems.set(word,value);
 return value;
}
// One missing, extra, transposed or mistyped letter. Never autocorrect a model or a fault code.
function near(a,b){
 if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
 if(b.length>a.length)return near(b,a);
 let i=0;while(i<b.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.slice(i+1)===b.slice(i);
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
const parts=text=>[...new Set(text.split(' ').filter(w=>w&&!stops.has(w)))];
// Recognise observations, never infer a failed component. In particular a no-crank
// report is a different starting point from normal cranking without ignition.
const starter=/стартер|пускач|прокрутк|коленвал|двигател|дизел|мотор|starter|engine/;
const hydraulics=/гидравл|гидроцилиндр|гидросистем|стрел[а-я]*|ковш|boom|bucket|hydraulic/;
const transmission=/короб|акпп|кпп|передач|трансмис|сцеплен|реверс|задн|transmission|gearbox|reverse/;
const hot=/горяч|прогр|нагрев|нагре[лт]|(?:^| )(?:hot|warm)(?: |$)/;
const cold=/холод|cold/;
const signals=[
 ['no-start',/не (?:завод|завел|завест|запус|схватыв)|(?:no|not|wont|doesnt) start/],
 ['power',/(?:не|плохо|слабо|еле) тян(?:ет|ут)|нет тяги|(?:слаб|низк)[а-я]* тяг|не хватает (?:мощност|тяги)|(?:пропа|пада|упал|теря|потер|снизил)[^ ]* (?:тяг|мощност)|(?:тяг[аиу]|мощность) (?:пропа|упал|снизил|пада)|(?:loss of|no|low|loses) power/],
 ['boom',/(?:стрел[а-я]*|ковш[а-я]*) (?:не |медленно )?(?:подн|подъ|идет вверх)|(?:подн|подъ)[а-я]* (?:стрел|ковш)|boom.{0,25}(?:lift|raise|rise)/],
 ['oil',/(?:утеч|теч|потек|кап|подтек|протек)[а-я]* масл|масл[а-я]* (?:теч|потек|на зем|под |кап|подтек)|oil leak|leaking oil/],
 ['slip',/(?:пробукс|буксу|проскальз)[а-я]* (?:кпп|акпп|мкпп|короб|передач)|(?:кпп|акпп|мкпп|короб[а-я]*|передач[а-я]*) (?:пробукс|буксу|проскальз)|(?:transmission|gear|gearbox) slip/]
];
function signal(text){
 // A blocked auger, drill or fan also "does not turn". Require a starter
 // context before classifying a longer query as a no-crank complaint.
 const stopped=/не (?:враща|крут|проворач|срабатыва)|нет прокрут|молчит|только щелк|не щелк/.test(text);
 if((stopped&&(starter.test(text)||/^(?:вообще )?не (?:крутит|проворачивает)$/.test(text)))||
    /(?:no|not|wont|doesnt) (?:crank|turn over)/.test(text))return 'no-crank';
 if(/(?:уводит|увело|тащит|потащил|тянет|ведет|сносит|сносило|стаскива)[а-я]*(?: [а-я]+){0,2} (?:в сторон|влево|вправо|налево|направо|при тормож)|(?:машин|грузовик|тягач|экскаватор)[а-я]* (?:увод|увел|потащил)|pulls? to (?:the |one )?(?:side|left|right)/.test(text))return 'pull';
 if(hot.test(text)&&/задн|реверс|reverse/.test(text)&&/пропа|нет|не (?:едет|включ|работа)|теря|отказ|no reverse/.test(text))return 'reverse-hot';
 if(hot.test(text)&&/не едет|не трогается|пропа[а-я]* ход|нет хода|едет .{0,35}нет/.test(text))return 'drive-hot';
 const topic=signals.find(([,re])=>re.test(text))?.[0];
 if(topic==='power'&&hydraulics.test(text))return 'hydraulic-power';
 if(topic==='power'&&transmission.test(text))return 'drive-power';
 return topic;
}
// For each family, give the general card priority over a specialised case
// unless the user named a specific component, vehicle or observed condition.
const primary={
 'no-crank':['no-crank'], 'no-start':['diesel-no-start'], power:['engine-weak','boost'],
 'hydraulic-power':['hydraulic-weak','fluid'], 'drive-power':['powershift-loss','clutch-slip'],
 'drive-hot':['loader-no-drive','powershift-loss'], 'reverse-hot':['reverse-hot'], pull:['truck-pull']
};
function socketSize(text){
 if(/блок|цилиндр|гбц|болт[ау]? [а-я]*двигател/.test(text))return '';
 const size=text.match(/(?:голов(?:к[ауиеой]+|очк[ауи])|socket) (?:на |под )?(\d{1,3})(?= |мм|mm|$)/)||
   text.match(/(?:^| )(\d{1,3})(?: ?(?:мм|mm)| ю)? (?:торцев[а-я]+ )?(?:головк|socket)/);
 return size?.[1]||'';
}
const compiled=new WeakMap();
function fields(row){
 if(compiled.has(row))return compiled.get(row);
 const [title,sub,kind,id,,,detail='',extra='']=row;
 const head=norm(title),subtitle=norm(sub);
 const keys=[aliases[title],kind==='workshop'?symptoms[id]:kind==='guide'?guideAliases[id]:'',extra].filter(Boolean).join('|').split('|').map(norm).filter(Boolean);
 const high=[head,subtitle,...keys].join(' '),full=norm(detail);
 const words=parts(high);
 const info={head,subtitle,keys,high,full,words,main:new Set(words.map(stem)),body:new Set(parts(full).map(stem)),
   topics:new Set([head,subtitle,...keys].map(signal).filter(Boolean))};
 compiled.set(row,info);
 return info;
}
const weak=new Set(['горячий','холодный','нагрузк','плохо','после','очень','иногда','прогрев','утро','утром','дизель','нагрузкой','работе']);
function queryInfo(query){
 const value=norm(query),tokens=parts(value).slice(0,32);
 const topic=signal(value);
 return {value,tokens:tokens.map(w=>[w,stem(w)]),topic,size:socketSize(value),
   codes:tokens.filter(w=>/\d/.test(w)),
   tracked:topic==='pull'&&/гусениц|гуск|экскаватор|бульдозер/.test(value),
   hot:hot.test(value),cold:cold.test(value)};
}
// Return a short question only when the initial observation is ambiguous.
// Selecting a branch runs a visible query, it never records a diagnosis.
function clarify(query){
 const q=queryInfo(query),v=q.value;
 if(!v)return null;
 if(q.size)return {prompt:'Размер '+q.size+' мм относится к расстоянию между гранями. Отдельно проверьте квадрат привода воротка.'};
 if(v==='головка'||v==='головку')return {prompt:'Какая головка нужна?',choices:[
   ['Инструмент','Торцевая головка'],['Деталь двигателя','Головка блока цилиндров']
 ]};
 if(v==='горловина'||v==='заливная горловина')return {prompt:'Уточните по маркировке машины, к какому баку или системе относится горловина. Не открывайте горячую систему охлаждения.'};
 if(q.topic==='power'&&!starter.test(v)){
   const condition=q.hot?' после прогрева':q.cold?' на холодную':'';
   return {prompt:'Что именно потеряло тягу?',choices:[
     ['Двигатель','Двигатель не тянет'+condition],
     ['Передачи',q.hot?'После прогрева машина не едет':'Буксует коробка под нагрузкой'],
     ['Ковш','Ковш не тянет под нагрузкой'+condition]
   ]};
 }
 if(q.topic==='no-start'&&!/крут|прокрутк|вращ|проворач|стартер|crank|turn over/.test(v))return {
   prompt:'При попытке пуска двигатель проворачивается?',choices:[
     ['Нет прокрутки','Стартер не крутит'],['Крутит без пуска','Крутит, но не схватывает'],
     ['Крутит медленно','Стартер еле крутит']
   ]};
 if(q.topic==='pull'&&!q.tracked&&!/тормож|тормоз|грузовик/.test(v))return {
   prompt:'Когда машину уводит? До проверки специалистом движение опасно.',choices:[
     ['При торможении','Тянет при торможении'],['При прямом ходе экскаватора','Уводит экскаватор']
   ]};
 if(q.topic==='oil'&&!/шток|цилиндр|фильтр|сальник|сапун|шланг|рукав/.test(v))return {
   prompt:'Где заметили масло?',choices:[
     ['На штоке','Масло на штоке'],['У фильтра','Течет из-под фильтра'],['У сальника','Течет сальник']
   ]};
 return null;
}
function rank(row,q){
 if(!q.value)return 1;
 const {head,subtitle,keys,high,full,words,main,body,topics}=fields(row);
 const v=q.value,kind=row[2],id=row[3];
 if(q.size){
   if(head==='торцевая головка')return 178;
   if(head==='socket')return 158;
   if(kind==='course'&&id==='l13')return 165;
   // A requested wrench size is not an engine model, part number or a DTC.
   if(kind!=='journal')return 0;
 }
 if(v===head)return 180;
 if(v===subtitle)return 172;
 if(keys.includes(v))return 164;
 // Do not match machine EX-21 to EX-210 or fault P0087 to P0088.
 if(kind==='journal'&&q.codes.some(w=>!phrase(high,w)&&!phrase(full,w)))return 0;
 if(kind==='guide'&&/сальник/.test(v)&&/соплив|потек|течет/.test(v)&&!/сальник/.test(high))return 0;
 if(q.topic&&['guide','journal','workshop'].includes(kind)){
   const target=kind!=='journal'&&(q.tracked?id==='travel-pull':primary[q.topic]?.includes(id));
   const direct=topics.has(q.topic);
   if(target||direct){
     const matched=q.tokens.filter(([,root])=>main.has(root)).length;
     const context=(q.hot&&hot.test(high)||q.cold&&cold.test(high))?4:0;
     return (target?153:142)+Math.round(10*matched/Math.max(1,q.tokens.length))+context;
   }
   if(q.topic==='no-crank'&&(topics.has('no-start')||!starter.test(high)))return 0;
   if(q.topic==='no-start'&&topics.has('no-crank'))return 0;
   if((q.topic==='power'||q.topic==='hydraulic-power')&&topics.has('pull'))return 0;
   if(q.topic==='pull'&&kind==='guide'&&id!=='travel-pull'&&!/увод|тянет в сторону/.test(high))return 0;
 }
 if(phrase(head,v))return 147;
 if(phrase(subtitle,v)||keys.some(k=>phrase(k,v)))return 133;
 if(v.length<3)return head.startsWith(v)||subtitle.startsWith(v)?50:0;
 if(head.includes(v)||subtitle.includes(v))return 108;
 if(keys.some(k=>k.includes(v)))return 96;
 if(phrase(full,v))return 66;
 if(!q.tokens.length)return 0;
 const n=q.tokens.length;
 let score=0,miss=0,core=0,strong=0;
 for(const [word,root] of q.tokens){
   const broad=weak.has(root)||weak.has(word)||root==='не';
   let points=0;
   if(phrase(high,word))points=85;
   else if(main.has(root))points=75;
   else if(body.has(root))points=34;
   else if(word.length>=3&&!/\d/.test(word)&&words.some(w=>w.startsWith(word)))points=52;
   else if(word.length>=5&&words.some(w=>near(word,w)||near(root,stem(w))))points=45;
   if(!points){
     if(n===1||(!broad&&n<=2))return 0;
     if(!broad)miss++;
   }else if(!broad){
     core++;
     if(points>40)strong++;
   }
   score+=points;
 }
 if(!core&&n>1)return 0;
 if(miss&&(!strong||core<2||miss>1))return 0;
 if(n>1&&core===1&&!strong&&score<50)return 0;
 return score/n;
}
function scored(rows,query,limit=Infinity){
 const q=queryInfo(query);
 if(!q.value)return rows.slice(0,limit);
 const hits=[];
 for(const row of rows){
   let points=rank(row,q);
   if(points<=0)continue;
   if(row[2]==='guide')points+=24;
   if(row[2]==='journal')points+=8;
   if(row[2]==='workshop')points+=4;
   hits.push([row,points]);
 }
 return hits.sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([row])=>row);
}
const guideRow=g=>[g.title,g.en,'guide',g.id,'wrench',null,
 [g.group,g.ask,...(g.branches||[]).map(b=>b.fact)].join(' '),g.aliases,g];
const journalRow=j=>[j.symptom,j.machine,'journal',j.id,'book',null,
 [j.date,j.group,j.conditions,j.checks,j.cause,j.action,j.result,j.tip,j.lesson,j.status,j.work?.parts].join(' '),j.conditions,j];
const books=new WeakMap();
function match(item,query){
 if(!books.has(item))books.set(item,[item.ru,item.en,'library',item.en,'library',null,[item.description,item.location,item.compare].join(' ')]);
 return rank(books.get(item),queryInfo(query));
}
window.findTerms={
  match,clarify,guideRow,journalRow,find:(rows,q,limit=35)=>scored(rows,q,limit),
  records:(entries,q)=>scored(entries.map(journalRow),q).map(row=>row[8]),
  symptoms:(items,q)=>scored(items.map(guideRow),q).map(row=>row[8])
};
})();
