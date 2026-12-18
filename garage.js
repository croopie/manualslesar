(() => {
'use strict';
// All artwork uses the same coordinate system. Each label has an independent
// anchor on the machine, so the printed and the touch versions point to one spot.
const {get,set,esc,shuffle,route}=Lab;
const ink='#30394d', tyre='#394357', shadow='#697995',steel='#a5b7cc',silver='#e5eef6',
  glass='#94cfe6', gold='#ffbd3a', amber='#ed922e',violet='#634bd0',red='#cc562a',blue='#20769d',white='#fff';
const path=(d,fill='none',stroke=ink,w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const box=(x,y,w,h,c=gold,r=4,s=ink,b=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+b+'"/>';
const dot=(x,y,r,c=silver,s=ink,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const label=(x,y,s,c=ink,size=16)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" stroke="none" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="bold">'+esc(s)+'</text>';
const group=(t,contents)=>'<g transform="'+t+'">'+contents+'</g>';
const at=(x,y,s,contents)=>group('translate('+x+' '+y+') scale('+s+')',contents);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const points=(cx,cy,r,n,r0,c)=>times(n,i=>dot(cx+r*Math.sin(i*2*Math.PI/n),cy-r*Math.cos(i*2*Math.PI/n),r0,c,ink,1.2));
const wheel=(x,y,r=46)=>at(x,y,r/50,dot(0,0,49,tyre)+dot(0,0,42,'none',shadow,1.5)+dot(0,0,30,steel)+dot(0,0,23,silver)+points(0,0,17,8,2.4,shadow)+dot(0,0,10,gold));
const ground=()=>path('M25 262H615','none','#aebdd2',2)+times(27,i=>path('M'+(36+i*21)+' 263l-8 7','none','#c7d3e3',1.7));
const tracks=(x,y,w)=>box(x,y,w,74,tyre,37)+box(x+7,y+8,w-14,58,steel,29)+
  [x+37,x+w-37].map(u=>dot(u,y+37,26,gold)+dot(u,y+37,12,shadow)+points(u,y+37,19,6,2,white)).join('')+
  times(Math.floor((w-143)/29),i=>dot(x+88+i*29,y+51,12,shadow)+dot(x+88+i*29,y+51,4,silver,ink,1))+
  times(Math.floor((w-64)/15),i=>path('M'+(x+39+i*15)+' '+y+'v7m0 60v7','none',shadow,3));
const cab=(x,y,s=1)=>at(x,y,s,path('M0 95V2H75L100 94Z',gold)+path('M10 10H46V70H10ZM54 10H69L87 70H54Z',glass)+
  path('M10 76H24M47 72V94','none',ink,2)+box(-6,-4,90,8,tyre,2)+path('M19 50V31L38 14','none','#d7f4ff',4));
const vents=(x,y,n=5)=>times(n,i=>path('M'+(x+i*10)+' '+y+'l-6 23','none',ink,4));
function ram(x,y,x1,y1,w=14) {
  const len=Math.hypot(x1-x,y1-y), angle=Math.atan2(y1-y,x1-x)*180/Math.PI;
  return group('translate('+x+' '+y+') rotate('+angle+')',box(0,-w*.3,len,w*.6,silver,1,ink,2)+box(0,-w*.5,len*.63,w,gold,2,ink,2)+box(len*.57,-w*.57,6,w*1.14,amber,1,ink,2)+dot(0,0,w*.48,steel,ink,2)+dot(len,0,w*.4,steel,ink,2));
}
const models=[];
const part=(x,y,a,b,ru,en,description,atlas='',lesson='')=>({x,y,a,b,ru,en,description,atlas,lesson});
function model(id,title,lesson,note,draw,parts,modes=[],texts=[]){
 models.push({id,title,lesson,note,draw,parts,modes,texts});
}
// One true-scale slider–crank linkage, shown at the middle of each 180° interval.
model('diesel','Дизель в разрезе','l25','Один цилиндр. Показаны середины четырёх тактов. Фазы клапанов упрощены, турбина и смазочная система опущены.',(mode)=>{
 const inlet=mode===0,outlet=mode===3,power=mode===2;
 const cx=316,cy=248,theta=Math.PI*(mode+.5),radius=42;
 const x=cx+Math.sin(theta)*radius,y=cy-Math.cos(theta)*radius;
 const pin=y-Math.sqrt(113**2-(x-cx)**2),top=pin-25;
 const gas=['#bfe9f8','#ffe6ac','#ffba70','#dbdbe6'][mode];
 return box(210,38,212,162,steel,9)+box(221,59,190,141,silver)+box(245,63,142,140,white,0)+box(249,65,134,top-65,gas,0,gas,0)+
   path('M210 198L182 218V277L211 305H419L450 277V218L422 198H385V207H247V198',silver)+
   path('M112 51H270V73M520 51H362V73','none',ink,25)+
   path('M112 51H270V73M520 51H362V73','none',white,19)+
   path('M270 21V'+(inlet?87:73)+'M362 21V'+(outlet?87:73),'none',ink,7)+
   box(250,inlet?83:69,40,7,steel,3)+box(342,outlet?83:69,40,7,steel,3)+
   box(306,12,20,48,shadow)+path('M305 60H327L321 76H311Z',amber)+
   (power?path('M316 81l-18 19M316 81v18M316 81l18 19','none',red,3):'')+
   (inlet?path('M144 51h88m-12 -7l12 7 -12 7','none',blue,4):outlet?path('M390 51h88m-12 -7l12 7 -12 7','none',red,4):'')+
   dot(cx,cy,49,steel)+path('M'+(cx-(x-cx)*.45)+' '+cy+'H'+x,'none',ink,32)+
   path('M'+cx+' '+cy+'H'+x,'none',shadow,22)+dot(cx,cy,13,silver)+
   path('M'+cx+' '+pin+'L'+x+' '+y,'none',ink,22)+path('M'+cx+' '+pin+'L'+x+' '+y,'none',steel,15)+dot(x,y,14,silver)+dot(x,y,7,shadow,ink,1.5)+
   box(247,top,138,47,steel,4)+box(247,top+5,138,8,shadow,1,ink,2)+dot(cx,pin,11,silver)+
   path('M230 100V184 M403 100V184','none','#6199bf',8)+
   label(466,169,mode%2?'↑':'↓',violet,45)+label(465,194,'ход');
},[
 part(188,23,268,68,'Впускной клапан','Intake valve','Открывает путь свежему воздуху. В этом дизеле топливо впрыскивается отдельно.','','l26'),
 part(401,23,317,40,'Форсунка','Injector','Распылитель подаёт топливо к концу сжатия в горячий воздух.','injector','l28'),
 part(476,93,363,70,'Выпускной клапан','Exhaust valve','Пропускает продукты сгорания к выпускному коллектору.','','l26'),
 part(105,125,267,132,'Поршень','Piston','Принимает давление газов. Палец соединяет его с малой головкой шатуна.','piston'),
 part(99,180,248,166,'Гильза цилиндра','Cylinder liner','Её внутренняя поверхность направляет поршень. По ней движутся кольца.'),
 part(130,233,337,190,'Шатун','Connecting rod','Связывает палец поршня с шатунной шейкой коленвала.','rod'),
 part(521,255,315,248,'Коленчатый вал','Crankshaft','Преобразует движение поршня во вращение. Центр вала остаётся на месте.','crankshaft')
],['Впуск','Сжатие','Рабочий ход','Выпуск'],[
 'Поршень идёт вниз, объём растёт. Через открытый впускной клапан поступает воздух.',
 'Оба клапана закрыты. Поршень поднимается и сжимает воздух, его температура растёт.',
 'После впрыска и воспламенения газы расширяются. Коленчатый вал получает крутящий момент через шатун.',
 'Поршень идёт вверх и вытесняет отработавшие газы через выпускной клапан. За цикл вал сделал два оборота.'
]);

// Equal modules, constant centre distance, independent meshing of both pairs.
function cog(x,y,n,color,seconds,reverse,animate){
 const r=n*1.35;
 const teeth=times(n,i=>group('rotate('+360*i/n+')',box(-2,-r-3,4,7,color,.4,ink,1.1)));
 const body=teeth+dot(0,0,r-2,color,ink,1.2)+points(0,0,r*.59,5,r*.17,white)+box(-2,3,4,r-8,ink,1,ink,0)+dot(0,0,7,steel,ink,2);
 return group('translate('+x+' '+y+')','<g transform="rotate('+(reverse?180/n:0)+')">'+
   (animate?'<animateTransform attributeName="transform" type="rotate" from="'+(reverse?180/n:0)+'" to="'+(reverse?180/n-360:360)+'" dur="'+seconds+'s" repeatCount="indefinite"/>':'')+body+'</g>');
}
model('gearbox','Механическая КПП','l32','Параллельные валы, две постоянно зацепленные пары. Числа учебные. Справа видна выбранная пара с торца, вращение замедлено. Буква Z обозначает число зубьев.',(mode,spin)=>{
 const low=mode===0,neutral=mode===1,input=low?18:24,output=60-input;
 const pair=(x,z,on)=>{
   const d=z*2,t=242-(60-z)*2;
   return box(x-23,122-d,46,d*2,on?gold:steel,3)+box(x-23,t,46,(60-z)*4,on?gold:steel,3)+
     times(7,i=>path('M'+(x-22)+' '+(122-d+2*d*i/7)+'h44','none',ink,1.1))+
     times(15,i=>path('M'+(x-22)+' '+(t+(60-z)*4*i/15)+'h44','none',ink,1.1))+
     box(x-24,227,48,30,silver,3)+times(5,i=>dot(x-17+i*8.5,232,3,shadow,ink,.8))+
     label(x+(x<200?-39:39),122+d-10,z,ink,14)+label(x+(x<200?-39:39),t+18,60-z,ink,14);
 };
 const gx=low?178:neutral?233:288;
 return box(70,51,327,281,silver,12,shadow,2)+
   box(25,115,348,14,amber,3)+box(91,235,349,14,neutral?steel:violet,3)+
   [85,381].map(x=>[122,242].map(y=>box(x-8,y-24,16,48,shadow,3)).join('')).join('')+
   pair(139,18,low)+pair(327,24,mode===2)+
   box(162,220,21,44,low?gold:steel,2)+box(283,220,21,44,mode===2?gold:steel,2)+
   box(190,214,86,56,shadow,4)+box(gx-22,205,44,74,neutral?steel:violet,4)+
   path('M'+gx+' 166V197','none',ink,7)+box(gx-14,194,28,14,gold,2)+
   label(40,103,'Вход',ink,14)+label(425,268,'Выход',ink,14)+
   (neutral?label(521,118,'Разомкнуто',ink,14)+label(521,175,'N',violet,54)+label(522,211,'Вал свободен',ink,14):
     cog(534,119,input,gold,4,false,spin)+cog(534,200,output,violet,4*output/input,true,spin)+
     label(534,60,'Z = '+input)+label(534,290,'Z = '+output));
},[
 part(36,54,59,122,'Первичный вал','Input shaft','Получает вращение от сцепления. В этой модели обе ведущие шестерни жёстко закреплены на валу.','','l31'),
 part(136,26,139,132,'Ведущая шестерня I','First gear driver','18 зубьев. Малая шестерня вращает большую с 42 зубьями.','gear','l24'),
 part(36,294,142,284,'Ведомая шестерня I','First driven gear','Свободно вращается на подшипнике, пока её не соединит с выходным валом муфта.','gear','l24'),
 part(234,306,178,264,'Скользящая муфта','Sliding sleeve','Через ступицу связывает выбранное колесо со вторичным валом после выравнивания скоростей.'),
 part(316,26,328,103,'Ведущая шестерня II','Second gear driver','24 зуба. При тех же оборотах двигателя на второй передаче выходной вал вращается быстрее.','gear'),
 part(410,163,326,189,'Ведомая шестерня II','Second driven gear','36 зубьев. Вместе с ведущей шестернёй образует вторую ступень.','gear'),
 part(422,301,408,242,'Вторичный вал','Output shaft','Получает момент от выбранной пары и передаёт его дальше к главной передаче.','','l34')
],['I передача','N · нейтраль','II передача'],[
 '42 ÷ 18 ≈ 2,33. При 1 400 об/мин на входе получаем 600 об/мин на выходе и примерно в 2,33 раза больший момент без потерь. Внешнее зацепление меняет направление вращения.',
 'Муфта посередине. При вращении входного вала обе ведомые шестерни крутятся свободно. Момент к выходному валу через муфту не передаётся.',
 '36 ÷ 24 = 1,5. При 1 400 об/мин на входе выход даёт около 933 об/мин, а момент в идеале растёт в 1,5 раза. Переключение показано после синхронизации.'
]);
function pipe(d,c){return path(d,'none',c,7)}
model('hydraulic','Гидропривод стрелы','l49','Учебная схема с насосом постоянной подачи. Оранжевый путь идёт от насоса, синий ведёт в бак. Положение поршня условно. Управление нагрузкой и фильтры опущены.',mode=>{
 const push=mode===0,neutral=mode===1,left=neutral?steel:push?red:blue,right=neutral?steel:push?blue:red;
 const pos=push?374:neutral?313:258;
 return box(149,23,342,82,steel,7)+box(160,33,320,62,white,1)+
   box(162,35,pos-162,58,left,0,left,0)+box(pos+18,35,461-pos,58,right,0,right,0)+
   box(pos+16,54,565-pos,20,silver,2)+box(pos,30,18,68,gold,1)+
   pipe('M182 97V135H282V160',left)+pipe('M453 97V135H362V160',right)+
   box(249,160,146,75,white)+pipe('M181 266H282V235',red)+pipe('M362 235V277H516V299',blue)+
   (neutral?pipe('M282 235V208H362V235',blue)+path('M282 160V183M270 183H294M362 160V183M350 183H374','none',ink,5):push?
     pipe('M282 235V160',red)+pipe('M362 160V235',blue):
     pipe('M282 160L362 235',blue)+path('M282 235L362 160','none',white,14)+pipe('M282 235L362 160',red))+
   label(264,154,'A')+label(381,154,'B')+label(261,254,'P')+label(381,254,'T')+
   pipe('M105 264V319H473V305',blue)+dot(144,266,36,white)+path('M172 266L145 250V282Z',ink)+
   path('M228 266V295H431V277','none',shadow,5)+box(304,279,44,32,silver,1)+path('M310 302L340 287M328 287H340V299')+
   path('M455 278V326H567V278','none',ink,4)+box(458,294,106,29,'#93d8ef',0,blue,0)+
   label(210,70,'A',white,19)+label(440,49,'B',white,15);
},[
 part(40,257,148,265,'Насос','Pump','Подаёт жидкость в напорную линию P. Давление зависит от сопротивления потоку.','pump','l50'),
 part(133,197,258,195,'Распределитель','Directional valve','Меняет соединения между P, T и рабочими линиями A, B. Показана только активная позиция.','valve','hyd01'),
 part(82,83,182,113,'Линия A','Work line A','Связана с поршневой полостью. На выдвижении масло поступает сюда.','hose','l51'),
 part(567,133,452,135,'Линия B','Work line B','Соединена со штоковой полостью. Для втягивания подводим поток сюда.','hose','l51'),
 part(71,26,205,28,'Гидроцилиндр','Hydraulic cylinder','Перепад сил со стороны двух полостей приводит поршень и шток в движение.','cylinder','l51'),
 part(497,207,324,298,'Предохранительный клапан','Relief valve','При достижении заданного давления отводит поток из напорной линии в бак. Показана ветвь обхода.','','l52'),
 part(607,276,540,309,'Бак','Reservoir','Принимает возвратный поток T и снабжает насос жидкостью.','','hyd08')
],['Выдвижение','Нейтраль','Втягивание'],[
 'P → A, B → T. При достаточной силе поршень движется вправо. Из штоковой полости масло уходит в бак.',
 'P → T. Насос разгружен, A и B закрыты. В реальной машине возможны утечки и смещение груза. Нужны штатные механические опоры.',
 'P → B, A → T. Масло действует на меньшую площадь вокруг штока. При том же расходе втягивание быстрее. Пересечение внутри квадрата без соединения.'
]);

// Side elevations share wheel, track and ram primitives, not their layouts.
function machine(id,title,lesson,draw,parts){
 model(id,title,lesson,'Вид сбоку. Схема показывает взаимное расположение узлов без привязки к марке и масштабу.',()=>ground()+draw(),parts);
}
machine('excavator','Гусеничный экскаватор','road03',()=>tracks(65,187,287)+box(155,169,110,20,steel)+
 box(47,112,152,60,gold,16)+vents(92,130)+box(73,154,233,21,amber)+cab(195,79,.83)+
 path('M260 154L334 43L483 79L480 100L350 73L290 168Z',gold)+
 path('M468 54L490 56L529 203L507 209Z',gold)+ram(299,164,395,75)+ram(346,41,480,56,11)+
 ram(493,93,548,201,10)+path('M512 198L550 194Q561 264 478 252L454 227L491 231Z',shadow)+
 dot(480,87,8)+dot(519,207,7)+dot(280,155,7),[
 part(89,62,72,140,'Противовес','Counterweight','Уравновешивает рабочее оборудование. Движется вместе с платформой при повороте.'),
 part(294,25,349,57,'Стрела','Boom','Первая секция от поворотной платформы. Поднимает оборудование.'),
 part(411,151,354,113,'Цилиндр стрелы','Boom cylinder','Изменяет угол между платформой и стрелой.','cylinder','l51'),
 part(551,59,488,122,'Рукоять','Stick','Секция между стрелой и ковшом задаёт вылет ковша.'),
 part(593,239,523,234,'Ковш','Bucket','Отделяет и собирает грунт. Тяги передают ему движение цилиндра.'),
 part(213,304,211,255,'Гусеница','Track','Опирается на грунт и преобразует вращение звёздочки в движение.','track','l36')
]);
machine('loader','Фронтальный погрузчик','road04',()=>box(42,127,212,65,gold,10)+vents(61,142,8)+cab(155,57,.92)+
 path('M115 160H263V210H102ZM284 164H418L450 218H285Z',amber)+box(258,170,35,33,steel)+
 path('M315 128L396 117L516 214L499 231L380 152L320 155Z',gold)+ram(304,200,420,151)+
 ram(328,116,476,151)+path('M456 139L517 188L478 184Z',steel)+
 path('M489 146L520 166Q533 225 601 248L500 250L481 221Z',shadow)+dot(321,141,9)+wheel(149,211,51)+wheel(382,211,51),[
 part(100,69,102,151,'Моторный отсек','Engine bay','Сзади размещены дизель и элементы охлаждения. Масса задней части помогает уравновесить ковш.','engine','l25'),
 part(276,302,275,187,'Шарнир рамы','Articulation joint','Соединяет полурамы. Поворот машины изменяет угол между ними.'),
 part(317,72,356,135,'Рычаг подъёма','Lift arm','Передаёт усилие цилиндров на рабочее оборудование.'),
 part(461,68,405,127,'Цилиндр наклона','Tilt cylinder','Через рычаги меняет наклон ковша относительно рычагов подъёма.','cylinder','l51'),
 part(563,120,516,223,'Погрузочный ковш','Loader bucket','Захватывает и удерживает материал. Передняя кромка входит в насыпь.')
]);
machine('dozer','Бульдозер','road02',()=>box(96,124,323,73,gold)+cab(143,53,.83)+vents(324,146,7)+
 box(329,65,16,60,shadow)+tracks(78,186,361)+path('M245 212H501V235H245Z',amber)+
 ram(401,134,499,202,18)+path('M488 114H527Q495 210 566 248L481 248Z',steel)+path('M488 233L548 237L570 254H484Z',shadow)+dot(253,223,11),[
 part(87,81,151,191,'Рама машины','Main frame','Связывает силовой агрегат, ходовую часть и оборудование.'),
 part(324,40,361,157,'Моторный отсек','Engine bay','Дизель обеспечивает мощность для перемещения машины и гидросистемы.','engine','l25'),
 part(484,57,452,169,'Цилиндр подъёма','Lift cylinder','Задаёт высоту отвала. Тяговое усилие воспринимают брусья.','cylinder','l51'),
 part(583,167,503,173,'Отвал','Blade','Режущая кромка отделяет грунт, криволинейная поверхность направляет материал.'),
 part(446,296,427,223,'Толкающий брус','Push arm','Передаёт на отвал усилие движения машины.'),
 part(172,300,184,256,'Гусеница','Track','Создаёт тягу при сцеплении башмаков с грунтом.','track','l36')
]);
machine('roller','Грунтовый каток','road01',()=>box(60,106,229,86,gold,12)+cab(173,42,.84)+vents(83,127)+
 wheel(169,194,67)+box(270,147,63,38,steel)+dot(464,174,87,steel)+dot(464,174,72,shadow)+
 points(464,174,61,14,4,white)+path('M320 136H377L476 158V194H320Z',gold)+dot(464,174,32,silver)+dot(464,174,15,tyre)+
 path('M375 133L388 143L379 163H365Z',ink),[
 part(93,57,102,140,'Моторный отсек','Engine bay','Питает привод хода и вибровозбудитель.','engine','l25'),
 part(97,294,152,230,'Пневматическое колесо','Pneumatic tyre','Одна из задних опор и движитель машины.'),
 part(322,70,303,164,'Шарнир рамы','Articulation joint','Обеспечивает поворот передней рамы с вальцом.'),
 part(351,295,379,149,'Скребок','Scraper','Убирает налипший материал с поверхности вальца.'),
 part(491,36,499,114,'Валец','Drum','Передаёт вес и колебания на материал.'),
 part(588,218,466,173,'Опора вальца','Drum support','Несёт валец. Подшипники обеспечивают его вращение относительно рамы.','bearing','l21')
]);
machine('grader','Автогрейдер','road06',()=>box(45,128,197,64,gold,8)+vents(69,142,6)+cab(157,66,.86)+
 path('M220 129L269 87H473L550 192L521 203L450 115H282L237 175Z',gold)+
 ram(342,112,311,193,12)+ram(412,113,398,193,12)+box(293,182,129,19,shadow)+
 path('M291 192L428 213L414 254L270 232Z',steel)+path('M272 222L416 244L414 254L270 232Z',shadow)+
 box(73,206,151,28,amber)+wheel(92,219,42)+wheel(200,219,42)+wheel(530,219,42),[
 part(146,298,145,216,'Балансир','Tandem housing','Позволяет паре задних колёс приспосабливаться к неровностям.'),
 part(270,43,300,96,'Хребтовая рама','Main frame','Соединяет основные части машины над отвалом.'),
 part(372,45,332,138,'Цилиндр подъёма','Lift cylinder','Меняя высоту одного конца отвала, задаёт поперечный уклон.','cylinder','l51'),
 part(461,151,373,191,'Поворотный круг','Circle','Меняет угол отвала в плане, направляя поток материала.'),
 part(336,294,337,220,'Средний отвал','Moldboard','Расположен между осями. Профилирует поверхность и перемещает материал вбок.')
]);
machine('paver','Асфальтоукладчик','road05',()=>tracks(192,187,293)+box(175,131,294,62,gold)+vents(262,146,8)+
 box(184,60,11,73,shadow)+box(285,60,11,73,shadow)+box(151,51,180,13,gold)+
 path('M152 138H484L510 188H204V159H152Z',amber)+path('M378 87H597L552 176H425Z',gold)+
 box(141,173,352,17,shadow)+times(18,i=>path('M'+(151+18*i)+' 174v13','none',silver,2))+
 path('M308 194L104 247V225L309 176Z',steel)+box(44,225,76,33,shadow)+
 dot(149,226,25,gold)+path('M135 208q30 8 7 32M162 243q-30 -8 -7 -32'),[
 part(519,36,504,134,'Приёмный бункер','Hopper','Принимает горячую смесь перед продольной подачей.'),
 part(371,38,388,180,'Скребковый конвейер','Slat conveyor','Транспортирует смесь из бункера назад к шнекам.'),
 part(111,307,151,223,'Распределительный шнек','Auger','Распределяет смесь по ширине перед плитой. Показан с торца.'),
 part(55,152,83,239,'Выглаживающая плита','Screed','Формирует профиль и предварительно уплотняет слой.'),
 part(340,301,340,254,'Гусеница','Track','Перемещает укладчик. Равномерность движения влияет на ровность слоя.','track','l36')
]);

function truck() {
 return box(54,178,502,23,shadow)+path('M432 173V49H537L578 111V184H432Z',gold)+
 path('M457 60H498V116H457ZM511 60H532L561 116H511Z',glass)+
 box(466,132,68,46,amber)+vents(483,144,4)+box(548,133,31,32,silver)+
 box(397,174,49,42,steel)+box(335,187,61,23,silver)+
 wheel(123,219,42)+wheel(232,219,42)+wheel(513,219,42)+
 path('M232 219L341 199','none',ink,13)+path('M232 219L341 199','none',steel,8)+
 dot(232,219,14,shadow)+dot(341,199,7,silver)+dot(384,197,7,silver);
}
const drivetrain=()=>[
 part(603,96,498,149,'Дизель','Diesel engine','Под кабиной расположен источник крутящего момента.','engine','l25'),
 part(406,290,420,194,'Коробка передач','Gearbox','Между двигателем и карданным валом. Меняет соотношение скорости и момента.','gear','l32'),
 part(303,297,299,207,'Карданный вал','Driveshaft','Передаёт момент к мосту и допускает изменение угла при ходе подвески.','driveshaft','truck04'),
 part(175,301,231,219,'Ведущий мост','Drive axle','Главная передача и дифференциал передают тягу к колёсам. Показана проекция привода на боковой вид.','','l34')
];
machine('dump','Самосвал','truck01',()=>truck()+path('M35 69H343V42H444V61H398V158H94Z',gold)+
 times(5,i=>path('M'+(98+55*i)+' 79l14 65h17l-14 -65Z',amber))+
 path('M39 68L99 164','none',shadow,9)+dot(103,162,10)+ram(258,185,368,157,13),[
 part(199,33,189,104,'Самосвальный кузов','Dump body','Опрокидывается относительно заднего шарнира. Поднятый кузов требует штатной механической опоры.','','l04'),
 part(36,186,100,160,'Шарнир кузова','Body pivot','Обеспечивает поворот кузова относительно надрамника.'),
 part(412,109,332,163,'Цилиндр подъёма','Hoist cylinder','Создаёт момент относительно оси опрокидывания. Показана условная компоновка под кузовом.','cylinder','l51'),
 ...drivetrain()
]);
machine('tractor','Седельный тягач','truck05',()=>truck()+box(312,92,79,80,steel,9)+box(327,93,9,78,shadow)+box(370,93,9,78,shadow)+
 path('M131 178L151 143H207L225 178Z',steel)+path('M90 129L124 139H245V151H116L86 140Z',shadow)+dot(178,155,10,gold),[
 part(183,74,179,145,'Седло','Fifth wheel','Плита принимает часть массы полуприцепа. Замок удерживает его шкворень.'),
 part(39,71,70,189,'Лонжерон рамы','Frame rail','Продольная балка несёт седло, кабину, агрегаты и подвеску.','','truck01'),
 part(343,45,351,122,'Топливный бак','Fuel tank','Хранит дизельное топливо. Показан один из вариантов размещения.','','l28'),
 ...drivetrain()
]);
machine('trailer','Полуприцеп','truck06',()=>box(32,43,567,115,silver)+
 times(15,i=>box(48+i*36,48,5,101,steel,1,shadow,1))+box(38,156,557,22,shadow)+
 box(40,137,550,13,gold)+times(8,i=>box(63+i*68,139,34,9,red,1,white,1))+
 box(521,177,18,27,steel)+box(521,189,18,8,ink)+box(407,178,14,71,steel)+box(398,249,32,11,shadow)+
 box(293,185,90,44,steel,12)+wheel(85,222,39)+wheel(167,222,39)+wheel(249,222,39),[
 part(277,23,278,75,'Кузов','Trailer body','Размещает груз. Схема показывает закрытый полуприцеп.'),
 part(590,255,531,195,'Сцепной шкворень','Kingpin','Под передней частью полуприцепа. Входит в замок седла, допускает поворот тягача.','','truck05'),
 part(460,297,413,221,'Опорная стойка','Landing leg','Поддерживает переднюю часть отцепленного полуприцепа.'),
 part(334,292,336,205,'Воздушный ресивер','Air reservoir','Хранит запас сжатого воздуха для пневмосистемы. Давление может сохраняться после отцепки.','','l43'),
 part(163,299,167,221,'Осевой агрегат','Axle assembly','Через подвеску воспринимает часть веса. Показаны три оси без привода.','','truck02')
]);
function anchor(m,p,i,state){
 if(m.id==='gearbox'&&i===3)return [178+state*55,264];
 if(m.id==='diesel'&&i===5)return [state%2?296:336,190];
 return [p.a,p.b];
}
function diagram(m,state,print=false,active=-1,spin=false){
 const shapes=m.parts.map((p,i)=>{
   const [x,y]=anchor(m,p,i,state),color=active===i?violet:ink;
   const line='M'+p.x+' '+p.y+'L'+x+' '+y;
   return path(line,'none',white,5)+path(line,'none',color,active===i?3.5:1.9)+dot(x,y,active===i?7:4.3,color,white,2)+
     (print?dot(p.x,p.y,17,violet,white,2)+label(p.x,p.y+7,i+1,white,21):'');
 }).join('');
 return '<svg viewBox="0 0 640 340" role="img" aria-label="'+esc(m.title)+'" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">'+m.draw(state,spin)+shapes+'</svg>';
}
window.garagePreview=id=>{const m=models.find(item=>item.id===id);return m?'<svg viewBox="0 0 640 340" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+m.draw(0,false)+'</svg>':''};
window.garagePrint=models.map(m=>({id:m.id,title:m.title,svg:diagram(m,0,true),parts:m.parts.map(({ru,en,description})=>({ru,en,description}))}));
const ids=new Set(models.flatMap(m=>m.parts.map((_,i)=>m.id+'-'+i)));
window.validGarage=d=>!!d&&Array.isArray(d.passed)&&d.passed.every(s=>ids.has(s))&&new Set(d.passed).size===d.passed.length&&
  Number.isSafeInteger(d.attempts)&&Number.isSafeInteger(d.correct)&&d.attempts>=d.correct&&d.correct>=d.passed.length;

window.renderGarage=(root,detail='')=>{
 const [id,point]=detail.split('-');
 const m=models.find(m=>m.id===id)||models[0], mi=models.indexOf(m);
 const key=i=>m.id+'-'+i;
 const saved=get('garage',{passed:[],attempts:0,correct:0});
 let active=ids.has(detail)?+point:0, state=0,spin=false,queue=[],current=0,reply=-1,labels=[],missed=[];
 const $=s=>root.querySelector(s);
 const btn=(k,text,style='',attributes='')=>'<button class="btn '+style+'" data-ga="'+k+'" '+attributes+'>'+esc(text)+'</button>';
 const review=(p,i)=>btn('remember-'+i,'В карточки памяти','light')+
   '<a class="btn" href="#course/'+(p.lesson||m.lesson)+'">К уроку</a>'+
   (p.atlas?'<a class="btn" href="#atlas/'+p.atlas+'">В атлас</a>':'');
 function draw(focus=''){
   const quiz=queue.length>0, end=quiz&&current===queue.length, target=queue[current], solved=reply!==-1;
   const chosen=quiz?(solved?target:-1):active, p=m.parts[chosen], count=m.parts.filter((_,i)=>saved.passed.includes(key(i))).length;
   const head='<div class="ga-head panel"><label for="ga-machine">В гараже</label><select id="ga-machine">'+
     ['Узлы в разрезе','Строительная техника','Грузовики и прицепы'].map((name,j)=>'<optgroup label="'+name+'">'+models.slice([0,3,9][j],[3,9,12][j]).map(x=>'<option '+(x===m?'selected':'')+' value="'+x.id+'">'+esc(x.title)+'</option>').join('')+'</optgroup>').join('')+'</select>'+
     '<span class="muted">Узнано здесь · '+count+' из '+m.parts.length+'</span>'+
     (quiz?btn('read','К разбору'):btn('test','Проверить себя','primary'))+'</div>';
   const controls=!quiz&&m.modes.length?'<div class="ga-controls"><div class="tabs">'+m.modes.map((t,i)=>'<button data-ga="mode-'+i+'" class="'+(state===i?'active':'')+'" aria-pressed="'+(state===i)+'">'+t+'</button>').join('')+
     (m.id==='gearbox'?btn('spin',spin?'Остановить':'Вращать','light',state===1?'disabled':''):'')+'</div><p aria-live="polite">'+esc(m.texts[state])+'</p></div>':'';
   const prompt=quiz&&!end?'<div class="ga-prompt" tabindex="-1"><span class="eyebrow">Найдите узел · '+(current+1)+' из '+queue.length+'</span><h2>'+esc(m.parts[target].ru)+'</h2><span lang="en">'+esc(m.parts[target].en)+'</span></div>':'';
   const pins=m.parts.map((q,i)=>{
     const n=quiz?labels[i]:i+1;
     return '<button data-ga="point-'+i+'" class="ga-pin '+(chosen===i?'picked':quiz&&reply===i?'miss':'')+'" aria-label="'+(quiz?'Точка '+n:esc(q.ru))+'" style="left:'+q.x/6.4+'%;top:'+q.y/3.4+'%" '+(quiz&&solved?'disabled':'')+'>'+n+'</button>';
   }).join('');
   const name=chosen>=0?'<div class="ga-name"><span class="eyebrow">Точка '+(quiz?labels[chosen]:chosen+1)+'</span><h2>'+esc(p.ru)+'</h2><strong lang="en">'+esc(p.en)+'</strong><p>'+esc(p.description)+'</p></div>':'';
   const side=quiz?(solved?'<div class="learn-box '+(reply===target?'good':'retry')+'" role="status"><b>'+(reply===target?'Верно':'Здесь другой узел')+'</b>'+
     (reply===target?'':'<p>Вы выбрали «'+esc(m.parts[reply].ru)+'». '+esc(m.parts[reply].description)+'</p>')+'</div>'+name+'<div class="flow-btns">'+btn('next',current===queue.length-1?'К итогам':'Следующий узел','primary')+review(p,chosen)+'</div>':
     '<h3>Укажите точку на схеме</h3><p>Номера перемешаны. Проследите линию от номера до детали. После выбора откроется разбор.</p>'):
     name+'<div class="flow-btns">'+review(p,chosen)+'</div><div class="ga-list">'+m.parts.map((q,i)=>'<button data-ga="point-'+i+'" aria-pressed="'+(i===chosen)+'"><b>'+(i+1)+'</b>'+esc(q.ru)+'</button>').join('')+'</div>';
   const scene='<section class="ga-view panel"><h3>'+esc(m.title)+'</h3>'+prompt+'<div class="ga-art">'+diagram(m,state,false,chosen,spin)+pins+'</div>'+
     '<p class="muted fine">'+esc(m.note)+'</p>'+controls+'</section>';
   const result=end?'<section class="panel ga-result" tabindex="-1"><span class="eyebrow">'+esc(m.title)+'</span><h2>Узнано с первой попытки · '+(queue.length-missed.length)+' из '+queue.length+'</h2>'+
    '<p>'+(missed.length?'Вернитесь к этим деталям и попробуйте снова.':'Все точки найдены. Попробуйте объяснить, как связаны узлы в сборе.')+'</p>'+
    '<div class="flow-btns">'+missed.map(i=>'<a class="btn" href="#garage/'+key(i)+'">'+esc(m.parts[i].ru)+'</a>').join('')+'</div><div class="flow-btns">'+btn('test','Новый тест','primary')+btn('other','Следующая схема')+'</div></section>':'';
   root.innerHTML='<div class="ga">'+head+(end?result:'<div class="ga-columns">'+scene+'<aside class="panel ga-detail">'+side+'</aside></div>')+
     '<section class="ga-catalog panel"><h3>Все схемы · '+saved.passed.length+' из '+ids.size+' точек узнано</h3><div>'+models.map(x=>'<button data-ga="model-'+x.id+'" aria-pressed="'+(x===m)+'">'+esc(x.title)+'</button>').join('')+'</div></section></div>';
   $('#ga-machine').onchange=e=>route('garage',e.target.value);
   if(end)focus='.ga-result';
   if(focus&&$(focus))$(focus).focus({preventScroll:true});
 }
 function randomLabels(){
   labels=shuffle(m.parts.map((_,i)=>i+1));
 }
 root.onclick=e=>{
   const b=e.target.closest('button[data-ga]'); if(!b||b.disabled)return;
   const [act,s]=b.dataset.ga.split('-'),i=+s;
   const keep='[data-ga="'+b.dataset.ga+'"]';
   switch(act){
     case 'model':route('garage',s);return;
     case 'other':route('garage',models[(mi+1)%models.length].id);return;
     case 'point':
       if(queue.length){
         if(reply!==-1||current>=queue.length)return;
         reply=i;saved.attempts++;
         if(i===queue[current]){
           saved.correct++;
           if(!saved.passed.includes(key(i)))saved.passed.push(key(i));
         }else missed.push(queue[current]);
         set('garage',saved);draw('[data-ga="next"]');
         if(innerWidth<=1050)$('.ga-detail').scrollIntoView({block:'nearest'});
         return;
       }
       active=i;draw((b.classList.contains('ga-pin')?'.ga-pin':'.ga-list button')+keep);
       if(innerWidth<=1050)$('.ga-name').scrollIntoView({block:'nearest'});
       return;
     case 'mode':state=i;if(i===1)spin=false;draw(keep);return;
     case 'spin':spin=!spin;draw(keep);return;
     case 'read':queue=[];reply=-1;draw();return;
     case 'test':
       spin=false;current=0;missed=[];reply=-1;queue=shuffle(m.parts.map((_,j)=>j));randomLabels();break;
     case 'next':reply=-1;current++;randomLabels();break;
     case 'remember':{
       const q=m.parts[i];
       window.Memo?.open({question:m.title+' · где находится '+q.ru.toLowerCase()+' и для чего служит?',answer:q.ru+' — '+q.en+'. '+q.description,context:'Гараж',source:'#garage/'+key(i)});return;
     }
   }
   draw('.ga-prompt');
   $('.ga').scrollIntoView({block:'start'});
 };
 draw();
};
})();
