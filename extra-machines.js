(() => {
'use strict';
const {esc,shuffle}=Lab;
const ink='#243249',steel='#94a8bf',rubber='#38445a',silver='#e3ebf4',amber='#ef9125',gold='#ffbd33',sky='#a5e2ef',teal='#047e91',blue='#1b90c9',white='#fff';
const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const group=(move,content)=>`<g transform="${move}">${content}</g>`;
const rect=(x,y,w,h,c=gold,r=3,s=ink,b=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${b}"/>`;
const dot=(x,y,r,c=gold,s=ink,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const line=(d,c=ink,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const shape=(d,c=gold,s=ink,w=3)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const over=(x,y,s,obj)=>group(`translate(${x} ${y}) scale(${s})`,obj);
const ring=(n,draw)=>rep(n,i=>group('rotate('+i*360/n+')',draw));
const wheel=(x,y,r,truck=false)=>over(x,y,r/50,
 dot(0,0,48,rubber)+ring(25,rect(-3,-50,7,7,ink,1,ink,1))+dot(0,0,38,'none','#58657b',2)+
 dot(0,0,30,truck?silver:gold)+dot(0,0,24,truck?steel:amber,ink,1)+ring(8,dot(0,17,2.2,ink,ink,1))+dot(0,0,10,silver));
const track=(x,y)=>rect(x,y,137,48,rubber,24)+rect(x+7,y+7,123,34,steel,17)+
 rep(5,i=>dot(x+23+i*23,y+24,11,gold,ink,2)+dot(x+23+i*23,y+24,4,silver,ink,1.5))+
 rep(13,i=>line(`M${x+21+i*8} ${y}v5m0 38v5`,ink,3));
const vents=(x,y,n=7)=>rep(n,i=>line(`M${x+i*8} ${y}l-5 20`,rubber,4));
const piston=(x,y,u,v)=>{
 const l=Math.hypot(u-x,v-y);
 return group(`translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})`,
 rect(0,-5,l,10,silver)+rect(0,-9,l*.56,18,amber)+dot(0,0,8,steel)+dot(l,0,7,steel));
};
const cab=(x,y,k)=>over(x,y,k,
 shape('M0 111V74L19 3H103L110 111Z')+shape('M9 70L25 10H94L97 70Z',sky)+
 line('M36 10L13 67M56 11L34 68','#d4f5ff',8)+line('M60 10V69',ink,5)+
 rect(10,-3,103,10,rubber)+rect(84,-14,15,11,amber)+rect(48,77,12,4,ink)+
 line('M6 101H90',amber,5));
const chassis=()=>rect(68,220,548,28,rubber)+rect(177,238,431,19,steel)+
 cab(61,114,1.05)+rect(58,213,116,26)+rect(50,238,51,42,steel)+rect(50,242,28,14,white)+
 rect(56,198,19,37,rubber)+rep(3,i=>line(`M56 ${204+i*10}h18`,steel,2))+
 rect(301,244,115,42,silver,10)+line('M324 245V285M391 245V285',ink,6)+
 rect(104,229,183,20,ink)+rect(444,229,165,20,ink)+[144,248,481,568].map(x=>wheel(x,270,35,true)).join('');
const rotor=(x,y,r)=>over(x,y,r/60,dot(0,0,48,steel)+ring(12,shape('M-8 -48L-4 -58H8L6 -48Z',amber,ink,2))+
 ring(6,rect(-6,-43,12,28,rubber,2,ink,1))+dot(0,0,23,gold)+dot(0,0,13,silver));
const spray=(x,y)=>over(x,y,1,rect(-40,-4,80,8,sky)+rep(3,i=>rect(-34+i*30,4,8,6,blue,1,ink,2)+
 line(`M${-30+i*30} 16l-6 12m6 -12l6 12`,blue,3)));
const art={
 crane:()=>chassis()+rect(177,205,455,21)+rect(246,182,147,21,rubber)+rect(264,191,111,11,steel)+
 shape('M186 142H279L310 179H403V190H186Z',amber)+rect(181,128,39,55,rubber)+
 line('M184 163H216M184 174H216',gold,5)+
 piston(328,177,425,121)+line('M233 131L641 34',ink,3)+
 group('translate(282 155) rotate(-17)',rect(0,-11,374,22,silver)+rect(0,-15,268,30,steel)+
 rect(0,-20,170,40)+rect(158,-23,14,46,amber)+rect(256,-18,13,36,rubber)+
 line('M18 -12H146','#ffe492',5)+rect(361,-15,28,36,amber))+
 shape('M256 178L267 136H295L319 178Z')+dot(282,155,10,silver)+
 dot(239,145,24,rubber)+dot(239,145,17,steel)+dot(239,145,9,silver)+cab(343,114,.61)+
 line('M629 45V135H655V45M642 45V143',ink,3)+dot(642,45,15,amber)+dot(642,45,6,silver)+
 line('M643 163V175C667 199 624 204 626 181',ink,7)+shape('M622 131H664L656 166H630Z',amber)+dot(643,145,8,silver)+
 rect(400,235,16,63,silver)+rect(389,204,38,60,amber)+rect(380,295,56,10,ink)+
 line('M397 234L418 214M397 250L418 230',white,6),
 miller:()=>shape('M289 305L319 285H725V305Z','#dfe5ef','none')+line('M316 285H725',steel)+
 shape('M331 183L499 160L507 182L335 211Z',rubber)+
 group('translate(474 153) rotate(-23)',rect(0,-10,246,25,rubber,11)+rect(10,-7,224,18,amber)+
 rep(8,i=>dot(16+i*30,2,6,steel,ink,2))+line('M16 -16H241',ink,4))+
 rep(9,i=>dot(706+(i%3-1)*8,83+i*10,2+i%3,steel,ink,1))+
 piston(446,108,602,111)+
 rect(109,164,55,104,steel)+rect(121,189,29,72,silver)+rect(450,154,56,98,steel)+
 rect(463,163,30,76,silver)+track(64,257)+track(416,237)+
 rect(57,111,426,54)+rect(62,94,135,57)+vents(84,115,12)+cab(221,37,.83)+
 rect(338,70,124,58,sky,12)+line('M362 71V126M433 71V126',steel,7)+
 rect(185,129,309,26,amber)+rect(195,150,183,49,rubber)+
 shape('M199 172H375L383 273L357 283H199Z',silver)+rotor(283,247,60)+
 line('M415 106V143H326V173',blue,5)+spray(326,174)+line('M195 166H377',ink,5),
 recycler:()=>rect(79,146,573,61)+rect(88,101,198,58,amber)+vents(125,120,14)+
 cab(302,39,1)+rect(423,95,207,65)+vents(532,108,10)+rect(91,90,43,10,rubber)+
 shape('M296 161H461L492 273H260Z',silver)+rotor(372,245,60)+
 line('M588 152H416V181',blue,6)+spray(416,181)+
 line('M304 155L257 293',ink,14)+line('M304 155L257 293',amber,8)+dot(304,155,8)+
 shape('M68 210L88 166H229L249 210Z',amber)+shape('M491 210L515 166H653L679 210Z',amber)+
 wheel(159,247,58)+wheel(585,247,58)+
 rep(15,i=>dot(253+i*13,297-i%3*7,4,'#b89976','none')),
 mixer:()=>chassis()+rect(180,202,423,21)+
 shape('M449 204L492 142H507L548 204Z',rubber)+rect(190,140,20,66,steel)+
 group('translate(221 161) rotate(-13)',
 shape('M0 -23Q4 -59 61 -80H167L298 -33V33L167 80H61Q4 59 0 23Z',silver)+
 shape('M76 -80H120L81 80H61L38 69Z',teal,'none')+shape('M141 -80H159L121 80H103Z',gold,'none')+
 line('M34 -48Q62 -67 86 -67H153',white,7)+
 shape('M242 -58L258 -52V52L242 58Z',steel)+rect(293,-35,15,70,steel))+
 rect(190,131,32,60,teal)+dot(207,161,17,steel)+dot(207,161,7,silver)+dot(482,171,17,steel)+dot(482,171,7,silver)+
 shape('M506 39H605L577 94H536Z',amber)+rect(500,35,111,10)+
 shape('M546 95H573L592 139H572Z',steel)+
 line('M564 116V203M587 139V204',ink,5)+rep(4,i=>line(`M565 ${147+i*14}H586`))+
 shape('M563 129L710 198L699 222L568 154Z',gold)+line('M582 148L699 205',amber,5)+
 piston(603,215,656,190),
 backhoe:()=>rect(178,190,296,57,amber)+cab(294,72,1)+rect(173,162,132,45)+vents(207,173)+
 rect(300,231,54,36,steel)+line('M303 243H345M303 255H345')+
 shape('M464 224L459 143L574 49L595 67L502 160L493 215Z')+
 piston(479,195,565,83)+piston(505,122,585,55)+
 shape('M567 59L593 51L672 248L650 264L588 124Z',amber)+
 piston(617,93,672,232)+dot(583,66,10,silver)+
 shape('M665 229Q702 312 591 303L638 254L645 230Z')+
 line('M650 260L613 294',amber,6)+dot(658,249,9,silver)+line('M594 301H581',ink,6)+
 rect(477,176,26,124,silver)+rect(472,165,36,73)+rect(461,295,58,10,rubber)+
 wheel(404,245,60)+wheel(247,264,41)+
 piston(310,220,191,215)+
 shape('M321 164L309 193L211 206L156 272L129 263L190 177Z')+dot(305,181,9,silver)+
 shape('M65 304L164 301L156 240L123 225L113 265Z',gold)+line('M52 304H162',ink,6)+dot(145,263,8,silver),
 telehandler:()=>shape('M144 199H304L348 143H578L639 176V247H176Z',amber)+
 rect(446,164,180,67)+vents(576,182,6)+cab(300,82,1.13)+
 rect(303,213,69,40,steel)+line('M307 224H366M307 237H366')+
 piston(465,212,369,134)+
 group('translate(550 141) rotate(8)',rect(-356,-14,356,28,silver)+rect(-276,-19,276,38,steel)+
 rect(-195,-24,204,48)+line('M-170 -12H-34','#ffe6a0',5)+rect(-205,-28,16,56,amber))+
 dot(550,141,14,steel)+
 shape('M181 82H216L201 197H179Z',amber)+dot(196,94,10,silver)+
 rect(160,104,27,98,steel)+rect(155,108,37,14,rubber)+rect(155,165,37,14,rubber)+
 shape('M149 110H161V210H48L57 202L149 196Z',rubber)+
 wheel(229,248,57)+wheel(510,248,57)
};
// x and y give the numbered label centre. tx and ty locate the component.
const part=(x,y,tx,ty,name,en,description)=>({x,y,tx,ty,name,en,description});
const machines=[
 {
  id:'crane',name:'Автокран',en:'Truck crane',
  work:'Лебёдка тянет канат с крюком. Стрела задаёт, как далеко от крана окажется груз. При большем вылете допустимый груз обычно меньше.',
  parts:[
   part(476,39,499,89,'Телескопическая стрела','Telescopic boom','Вложенные секции выдвигаются. Длина стрелы и угол её подъёма вместе определяют вылет.'),
   part(703,121,642,154,'Крюковая подвеска','Hook block','Нижний узел с крюком и блоками, по которым идёт канат. К крюку через стропы подвешивают груз.'),
   part(208,63,239,145,'Грузовая лебёдка','Hoist winch','На барабан наматывается канат. При неизменном положении стрелы так поднимают крюк.'),
   part(364,341,408,273,'Выносная опора','Outrigger','Усилие передаётся через опорную пяту на подготовленное основание. Просадка меняет устойчивость крана.')
  ],
  fault:'Рама накренилась. Если одна опорная пята ушла в грунт, возможно, просело основание. Одного наклона мало, чтобы сделать вывод об утечке в цилиндре.',
  safe:'При наклоне сразу предупредите крановщика и выйдите из опасной зоны. Под грузом и рядом с опорами находиться нельзя.',
  tasks:[[2,'Стрела сохраняет длину и угол. Мастер спрашивает, какой узел поднимает крюк, наматывая канат. Найдите его.'],
   [3,'Машина стоит на площадке. Найдите узел, который передаёт усилие на основание через опорную пяту.']]
 },
 {
  id:'miller',name:'Дорожная фреза',en:'Cold planer',
  work:'Резцы срезают слой дорожного покрытия. Крошка уходит по ленте в самосвал. На схеме кожух барабана условно открыт.',
  parts:[
   part(244,341,283,247,'Фрезерный барабан','Milling drum','Под корпусом вращается барабан. Его сменные резцы снимают покрытие полосой заданной ширины.'),
   part(599,43,625,90,'Погрузочный конвейер','Discharge conveyor','Поднятая лента выносит снятый материал за пределы машины. Это последний участок пути крошки до кузова.'),
   part(392,102,325,174,'Рампа орошения','Water spray bar','Форсунки над барабаном распыляют воду, чтобы уменьшить пыль и нагрев резцов.'),
   part(65,216,137,277,'Гусеничная тележка','Track unit','Гусеница несёт часть массы и двигает машину вперёд. Стойка над тележкой меняет высоту рамы.')
  ],
  fault:'За фрезой остаётся узкий гребень в одном месте по ширине. Это повод проверить соответствующий ряд резцов. Одинаковая ошибка глубины по всей полосе указывает на другую задачу.',
  safe:'К барабану и ленте нельзя подходить для очистки на ходу. До осмотра нужны остановка, изоляция энергии и фиксация по инструкции.',
  tasks:[[1,'Покрытие снимается, но крошка не попадает в кузов. Покажите узел, который переносит её по наклонной ленте.'],
   [0,'На полосе виден узкий гребень после прохода машины. На каком узле расположены сменные резцы?']]
 },
 {
  id:'recycler',name:'Ресайклер',en:'Road reclaimer',
  work:'В этой машине ротор измельчает старое покрытие и смешивает его с добавками прямо на дороге. Смесь остаётся в слое под машиной. Камера показана в разрезе.',
  parts:[
   part(359,341,372,245,'Смесительный ротор','Mixing rotor','Зубья вращающегося ротора рыхлят материал, перемешивая его по глубине слоя.'),
   part(487,61,416,181,'Рампа подачи воды','Water injection bar','В этом режиме форсунки подают заданное количество воды в камеру. Это влияет на влажность смеси.'),
   part(235,118,275,240,'Задняя заслонка камеры','Rear door','Щиток за ротором меняет проход для выхода смеси из камеры. На этом рисунке машина идёт вправо.'),
   part(691,222,585,247,'Ведущее колесо','Drive wheel','Передаёт усилие на грунт. При пробуксовке колесо вращается, но машина продвигается медленнее.')
  ],
  fault:'В смеси тянется одна сухая полоса. По отметкам на пробах сравните её положение с зоной распыла форсунок. Если сухо по всей ширине, важна и общая подача воды.',
  safe:'Не заглядывайте под заслонку. Остаточное давление в линии и вращение ротора опасны даже после снятия команды.',
  tasks:[[1,'По всей глубине смесь измельчена, но видна сухая полоса. Где установлены форсунки, которые распределяют воду по ширине?'],
   [2,'Машина движется вправо. Какой узел позади ротора меняет проход для выхода смеси?']]
 },
 {
  id:'mixer',name:'Автобетоносмеситель',en:'Truck mixer',
  work:'Привод вращает барабан. Лопасти внутри него ведут смесь вглубь или к выходу в зависимости от направления вращения. Дальше смесь течёт по жёлобу.',
  parts:[
   part(292,44,358,124,'Смесительный барабан','Mixer drum','Наклонная ёмкость за кабиной. Внутренние винтовые лопасти перемешивают и перемещают бетон.'),
   part(195,89,207,161,'Редуктор барабана','Drum gearbox','Передаёт вращение от гидромотора к переднему концу барабана, снижая скорость и увеличивая крутящий момент.'),
   part(410,338,482,171,'Опорный ролик','Drum support roller','Несёт заднюю часть барабана. По ролику катится опорное кольцо на наружной поверхности ёмкости.'),
   part(688,113,644,181,'Разгрузочный жёлоб','Discharge chute','Открытый наклонный лоток направляет выходящий бетон к месту укладки.')
  ],
  fault:'Если бетон уже выходит из барабана, но накапливается в жёлобе, важно состояние и положение лотка. По этому признаку нельзя признать редуктор неисправным.',
  safe:'Держитесь вне зоны поворота жёлоба. Не тянитесь к роликам и не входите внутрь барабана. Очистка изнутри требует специальной процедуры.',
  tasks:[[2,'Мастер отметил шум под задним кольцом барабана. На какую деталь опирается заднее кольцо при вращении?'],
   [3,'Бетон выходит из барабана. Какой узел дальше направляет смесь к месту укладки?']]
 },
 {
  id:'backhoe',name:'Экскаватор-погрузчик',en:'Backhoe loader',
  work:'Спереди широкий ковш подбирает и грузит материал. Сзади узкий ковш на шарнирной рукояти копает ниже уровня стоянки. Это два разных рабочих механизма.',
  parts:[
   part(77,188,132,277,'Передний ковш','Front loader bucket','Широкий ковш впереди кабины поднимает сыпучий материал и опрокидывается при разгрузке.'),
   part(695,338,643,285,'Задний ковш','Backhoe bucket','На конце задней рукояти ковш разворачивается относительно пальца, набирая грунт к машине.'),
   part(681,118,619,157,'Рукоять','Dipper stick','Звено между стрелой и задним ковшом. При движении рукояти меняется расстояние от машины до ковша.'),
   part(502,341,490,261,'Задняя опора','Rear stabilizer','Передаёт нагрузку на основание и уменьшает раскачивание машины при копании.')
  ],
  fault:'По записи рукоять движется, а задний ковш не поворачивается относительно неё. Сначала разделите эти движения. Нужны сведения о цилиндре ковша и его тягах.',
  safe:'Не стойте между машиной и стеной или в зоне поворота задней стрелы. Опоры могут прижать ногу к грунту.',
  tasks:[[2,'Ковш поворачивается на своём пальце. Какое соседнее звено может приблизить его к машине, когда стрела неподвижна?'],
   [0,'Грунт уже вынут из траншеи. Какой ковш нужен, чтобы за один проход собрать широкую полосу рыхлого материала с площадки?']]
 },
 {
  id:'telehandler',name:'Телескопический погрузчик',en:'Telehandler',
  work:'Цилиндр меняет угол стрелы, а выдвижная секция меняет длину. С грузом на вилах важны оба параметра. Допустимую нагрузку смотрят по диаграмме для конкретного навесного оборудования.',
  parts:[
   part(405,42,379,116,'Телескопическая стрела','Telescopic boom','Одна секция скользит внутри другой. При выдвижении груз оказывается дальше от машины.'),
   part(99,65,175,151,'Каретка вил','Fork carriage','Рамка на конце стрелы удерживает вилы. Её наклон меняет положение вил относительно земли.'),
   part(73,281,110,206,'Вилы','Fork arms','Два стальных зуба входят под поддон. В боковой проекции один зуб скрыт за другим.'),
   part(395,340,418,174,'Цилиндр подъёма','Boom lift cylinder','Под стрелой видны корпус и шток. Изменение длины этого цилиндра поворачивает стрелу вверх или вниз.')
  ],
  fault:'Вилы опускаются. По видео разделите два случая. Если при неизменной длине стрелы уменьшается угол подъёма, важен контур подъёма. Если опускаются только концы вил, проверьте сведения о наклоне каретки.',
  safe:'При самопроизвольном движении предупредите оператора. Не пытайтесь удерживать груз и не заходите под стрелу.',
  tasks:[[3,'Выдвижная секция остаётся на месте. Найдите узел под стрелой, который меняет угол подъёма всей стрелы.'],
   [1,'Высота конца стрелы не меняется. Вилы наклоняются вместе с рамкой, к которой они прикреплены. Покажите эту рамку.']]
 }
];

function drawing(machine){
 const leaders=machine.parts.map(({x,y,tx,ty},i)=>{
  const d=`M${x} ${y}L${tx} ${ty}`;
  return line(d,white,6)+line(d,'#5341be',2.5)+dot(tx,ty,5,'#5341be',white,2)+dot(x,y,18,'#423787',white,2)+
   `<text x="${x}" y="${y+7}" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" font-weight="bold" fill="white">${i+1}</text>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 380" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  ${line('M31 305H729',steel,2)}${rep(34,i=>line('M'+(56+i*20)+' 306l-8 9','#bdcede',2))}
  ${art[machine.id]()}${leaders}
 </svg>`;
}
for(const machine of machines)machine.art=drawing(machine);

function chart(m,quiz=false){
 return `<figure class="xm-art" aria-label="${esc(m.name)}. Схема сбоку">${m.art}
  ${m.parts.map(({x,y,name},i)=>`<button type="button" data-xm-point="${i}" class="xm-pin" style="left:${x/7.6}%;top:${y/3.8}%" aria-label="Точка ${i+1}${quiz?'':'. '+esc(name)}">${i+1}</button>`).join('')}
 </figure>`;
}

function render(box,api){
 const model=machines.find(m=>m.id===api.detail)||machines[0];
 box.innerHTML='<section class="xm"></section>';
 const root=box.firstElementChild;
 const find=s=>root.querySelector(s);
 // Each machine returns to the queue after a miss. The answer is locked until Next.
 let queue,misses,answered;
 function learn(){
  queue=null;
  root.innerHTML=`<div class="xm-tools">
   <label for="xm-model">Машина</label>
   <select id="xm-model">${machines.map(m=>`<option value="${m.id}" ${m===model?'selected':''}>${m.name}</option>`).join('')}</select>
   <button class="btn primary" data-xm="start">Проверить себя · 6 задач</button>
  </div>
  <div class="xm-grid">
   <section class="panel xm-side">
    <h2 lang="en">${model.en}</h2><p>${model.work}</p>
    ${chart(model)}
    <p class="xm-tips">Выберите номер на схеме или название детали.</p>
    <div class="xm-list">${model.parts.map((part,i)=>`<button data-xm-point="${i}"><b>${i+1}</b>${part.name}</button>`).join('')}</div>
   </section>
   <section class="panel xm-notes">
    <div aria-live="polite" class="xm-point"></div>
    <section class="xm-symptom"><h3>Что заметил механик</h3><p>${model.fault}</p></section>
    <section class="xm-caution"><h3>Безопасность</h3><p>${model.safe}</p></section>
    <a class="btn light" href="${esc(api.link(model.id))}">Разобрать по узлам →</a>
   </section>
  </div>`;
  find('#xm-model').onchange=e=>Lab.route('garage','extra~'+e.target.value);
  point(0);
 }
 function point(i){
  const p=model.parts[i];
  root.querySelectorAll('[data-xm-point]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.xmPoint===i)));
  find('.xm-point').innerHTML=`<div class="eyebrow">Узел ${i+1} из ${model.parts.length}</div>
   <h2>${p.name}</h2><strong lang="en">${p.en}</strong><p>${p.description}</p>`;
 }
 function ask(){
  const {m,task}=queue[0];
  answered=false;
  root.innerHTML=`<section class="panel xm-quiz">
   <div class="xm-tools"><b class="eyebrow">Зачтено ${machines.length-queue.length} из ${machines.length}</b>
    <button class="btn" data-xm="learn">К обзору</button></div>
   <h2 tabindex="-1">${m.name} · <span lang="en">${m.en}</span></h2>
   <p>${task[1]}</p>
   ${chart(m,true)}
   <div class="xm-feedback" aria-live="polite"><p>Выберите точку на схеме. Если ошибётесь, задача встретится ещё раз.</p></div>
  </section>`;
  find('h2').focus({preventScroll:true});
  find('.xm-quiz').scrollIntoView({block:'nearest'});
 }
 function respond(i){
  if(answered)return;
  answered=true;
  const item=queue.shift();
  const {m,task:[target]}=item;
  const p=m.parts[target],picked=m.parts[i],correct=i===target;
  if(!correct){misses++;queue.push(item)}
  root.querySelectorAll('[data-xm-point]').forEach((btn,n)=>{
   btn.disabled=true;
   if(n===target)btn.classList.add('xm-right');
   else if(n===i)btn.classList.add('xm-wrong');
  });
  const feedback=find('.xm-feedback');
  feedback.innerHTML=`${correct?'<p class="xm-ok">Верно</p>':`<p class="xm-miss">Точка ${i+1} · ${picked.name}. ${picked.description}</p>`}
   <p><strong>${target+1} · ${p.name} <span lang="en">/ ${p.en}</span></strong></p><p>${p.description}</p>
   ${queue.length?`<button class="btn primary" data-xm="next">${correct?'Дальше':'Продолжить с повторением'}</button>`:
    `<p class="xm-ok">Зачтено 6 из 6. ${misses?'Повторных попыток — '+misses+'.':'Все узлы найдены с первого раза.'}</p>
    <button class="btn primary" data-xm="learn">К обзору машин</button> <button class="btn" data-xm="start">Ещё раз</button>`}`;
  feedback.querySelector('button').focus({preventScroll:true});
  feedback.scrollIntoView({block:'nearest'});
  if(!queue.length)api.pass();
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.hasAttribute('data-xm-point')){
   const i=Number(b.dataset.xmPoint);
   if(queue)respond(i);else point(i);
  }else if(b.dataset.xm==='start'){queue=shuffle(machines).map(m=>({m,task:shuffle(m.tasks)[0]}));misses=0;ask()}
  else if(b.dataset.xm==='next'&&answered&&queue.length)ask();
  else if(b.dataset.xm==='learn'){learn();find('#xm-model').focus({preventScroll:true});find('.xm-tools').scrollIntoView({block:'nearest'})}
 };
 learn();
}
window.ExtraMachines={render,machines};
})();
