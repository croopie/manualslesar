(() => {
  'use strict';
  const parts = [];
  let group;
  function part(id, ru, en, purpose, where, compare, check) {
    parts.push({ id, ru, en, group, purpose, where, compare, check });
  }

  group = 'Двигатель';
  part('engine', 'Дизельный двигатель', 'Diesel engine',
    'Сжимает воздух в цилиндрах. Впрыснутое топливо воспламеняется, и давление газов через поршни и шатуны вращает коленвал.',
    'Под капотом, под откидной кабиной или в моторном отсеке за кабиной экскаватора.',
    'У коробки передач тоже есть литой корпус. На двигателе видны головка блока, впуск и выпуск.',
    'До запуска осмотрите опоры, стыки и шланги. Ищите следы масла, топлива и охлаждающей жидкости.');
  part('piston', 'Поршень', 'Piston',
    'Принимает давление газов и передаёт усилие шатуну через поршневой палец.',
    'В цилиндре двигателя. Увидеть его целиком можно при разборке.',
    'У гильзы цилиндра сквозная полость. У поршня сверху днище, ниже канавки для колец, сбоку отверстие для пальца.',
    'На снятой детали ищите вертикальные задиры на юбке, трещины и следы прогара на днище.');
  part('rod', 'Шатун', 'Connecting rod',
    'Соединяет поршень с коленвалом и передаёт усилие между ними.',
    'Внутри блока. Малая головка соединяется с пальцем поршня, большая охватывает шейку коленвала.',
    'От тяги подвески отличается двутавровым стержнем и разъёмной большой головкой с крышкой.',
    'Осмотрите вкладыши и втулку на задиры. Крышку и шатун сохраняют парой в исходной ориентации.');
  part('crankshaft', 'Коленчатый вал', 'Crankshaft',
    'Превращает движение поршней через шатуны во вращение. Передаёт крутящий момент маховику.',
    'В нижней части блока на коренных подшипниках.',
    'У распредвала выступают кулачки. Здесь видны смещённые цилиндрические шейки, щёки и противовесы.',
    'На открытых шейках ищите риски, задиры и цвета побежалости. Овальность определяют измерением.');
  part('injector', 'Топливная форсунка', 'Fuel injector',
    'Подаёт порцию распылённого топлива в камеру сгорания дизеля.',
    'На головке блока. К форсунке подходит топливная трубка, у электронных моделей есть разъём.',
    'Свеча накаливания тоже тонкая и длинная, но к ней подходит только электрическое питание.',
    'Ищите чёрный налёт вокруг посадочного места. Струя топлива опасна. Не ищите течь рукой и не ослабляйте трубки под давлением.');
  part('turbo', 'Турбокомпрессор', 'Turbocharger',
    'Отработавшие газы вращают турбину. На общем валу с ней компрессор нагнетает воздух в двигатель.',
    'У выпускного коллектора, между выхлопной трубой и трактом наддува.',
    'У центробежной помпы тоже есть корпус в форме улитки. У турбокомпрессора две улитки на одном валу.',
    'После остывания проверьте крепление патрубков, потёки масла и следы сажи на стыках выпуска.');
  part('radiator', 'Радиатор охлаждения', 'Engine radiator',
    'Передаёт тепло от охлаждающей жидкости воздуху через трубки и тонкие рёбра.',
    'В пакете теплообменников перед вентилятором или рядом с ним.',
    'Интеркулер похож снаружи. Проследите патрубки радиатора до системы охлаждения, интеркулера — до впуска и турбокомпрессора.',
    'На остывшей машине ищите замятые рёбра, забитые соты и высохшие цветные потёки. Горячую крышку не открывают.');
  part('fan', 'Вентилятор охлаждения', 'Cooling fan',
    'Прогоняет воздух через теплообменники, особенно при малой скорости движения машины.',
    'В кожухе возле радиатора. Привод бывает ременным, электрическим или гидравлическим.',
    'В отличие от крыльчатки помпы имеет крупные лопасти с заметным углом установки и работает в воздухе.',
    'После блокировки привода проверьте трещины у корня лопастей и следы касания кожуха. Возможен автоматический запуск.');
  part('filter', 'Масляный фильтр', 'Oil filter',
    'Удерживает частицы загрязнений в моторном масле. Показан навинчиваемый фильтр.',
    'На блоке двигателя или на вынесенной головке фильтра в системе смазки.',
    'Топливный и гидравлический фильтры могут выглядеть так же. Сверяйте номер детали и схему магистралей.',
    'Ищите масло по стыку с головкой и вмятины на корпусе. Проверьте дату замены по журналу.');
  part('belt', 'Поликлиновой ремень', 'Serpentine belt',
    'Передаёт вращение от шкива коленвала к генератору и другим навесным агрегатам.',
    'На переднем торце двигателя, огибает шкивы и натяжитель.',
    'У поликлинового ремня мелкие продольные рёбра. У зубчатого ремня зубья расположены поперёк.',
    'При заблокированном запуске осмотрите края, отсутствующие участки рёбер, следы масла и смещение относительно шкива.');
  group = 'Инструмент и детали';
  part('spanner', 'Комбинированный ключ', 'Combination wrench',
    'Передаёт усилие на грани гайки или головки болта.',
    'В наборе ручных ключей. На рукоятке обычно указан размер под ключ.',
    'На одном конце открытый зев, на другом замкнутое кольцо. У рожкового ключа оба зева могут быть открыты.',
    'Проверьте параллельность губок, износ профиля кольца и отсутствие трещин. Размер подбирают по граням.');
  part('bolt', 'Болт', 'Hex bolt',
    'Стягивает детали в резьбовом соединении. Усилие прижима возникает при затяжке.',
    'В креплениях кронштейнов, фланцев, крышек и опор.',
    'У шпильки нет головки. Здесь шестигранная головка и стержень с наружной резьбой.',
    'Сверьте класс прочности, длину и шаг резьбы. Ищите вытяжку стержня, повреждённые витки и смятые грани.');
  part('nut', 'Гайка', 'Hex nut',
    'Навинчивается на болт или шпильку и вместе с ними удерживает соединение.',
    'На конце резьбового стержня, например у фланца или стремянки рессоры.',
    'У шайбы отверстие гладкое. Внутреннюю резьбу гайки видно по виткам в отверстии.',
    'Проверьте грани и состояние первых витков. Заметный перекос может означать повреждение резьбы.');
  part('bearing', 'Шариковый подшипник', 'Ball bearing',
    'Поддерживает вращающийся вал и снижает трение за счёт качения шариков по дорожкам.',
    'В генераторе, роликах привода и корпусах агрегатов.',
    'Во втулке скольжения нет тел качения. У роликового подшипника вместо шариков цилиндры или конусы.',
    'У снятой детали проверьте плавность вращения, состояние уплотнений и наличие ржавчины. Допустимый люфт зависит от узла.');
  part('gear', 'Шестерня', 'Spur gear',
    'Передаёт вращение зацеплением зубьев. Соотношение числа зубьев определяет изменение частоты вращения.',
    'В коробке передач, редукторе и приводах механизмов.',
    'Зубья звёздочки охватывает цепь. Зубья показанной шестерни входят в зацепление с другим зубчатым колесом.',
    'Осмотрите рабочие поверхности зубьев. Ищите сколы, мелкие раковины и неравномерную полосу контакта.');
  group = 'Гидравлика';
  part('cylinder', 'Гидроцилиндр', 'Hydraulic cylinder',
    'Преобразует давление жидкости в поступательное усилие штока. Так поднимают стрелу и поворачивают ковш.',
    'Между рамой и подвижным звеном, например между стрелой и рукоятью экскаватора.',
    'У амортизатора тоже есть шток. У показанного гидроцилиндра есть два порта подачи и отвода масла.',
    'Осмотрите шток на риски и ржавчину, а выход штока на потёки. Держитесь вне зоны движения оборудования.');
  part('pump', 'Гидронасос', 'Hydraulic pump',
    'Преобразует вращение в поток рабочей жидкости. Давление возникает при сопротивлении потоку. Показан шестерённый насос.',
    'У привода двигателя или коробки отбора мощности. К всасывающему порту подходит линия от бака.',
    'Гидромотор может выглядеть так же. Он получает поток и вращает механизм. Назначение сверяют по схеме и маркировке.',
    'Ищите следы утечки у вала и соединений. При необычном шуме проверьте уровень масла и состояние всасывающей линии по инструкции.');
  part('hose', 'Рукав высокого давления', 'Hydraulic hose',
    'Передаёт жидкость под давлением между узлами, которые перемещаются относительно друг друга.',
    'На стреле, у распределителя и гидроцилиндров. Часто обозначается РВД.',
    'У РВД есть силовая оплётка, обжатые наконечники и маркировка давления. Вид наконечника сам по себе не подтверждает пригодность.',
    'Ищите вздутия, перегибы и оголённую оплётку с безопасного расстояния. Никогда не ищите струю рукой.');
  part('valve', 'Гидрораспределитель', 'Directional control valve',
    'Направляет поток от насоса к выбранной полости гидроцилиндра, а обратный поток в бак.',
    'В блоке управления рабочим оборудованием, к которому подходят группы рукавов.',
    'Показаны секции с рычагами и парами рабочих портов. У простого коллектора нет подвижных золотников.',
    'При опущенном оборудовании и снятом давлении осмотрите стыки секций и выходы золотников на следы течи.');
  group = 'Электрика';
  part('battery', 'Аккумуляторная батарея', 'Starter battery',
    'Запасает энергию и отдаёт большой ток стартеру. На многих грузовиках две АКБ по 12 В соединены последовательно.',
    'В ящике на раме, под ступенью или в отдельном отсеке.',
    'В отличие от блока предохранителей у АКБ есть два мощных полюсных вывода и маркировка ёмкости в А·ч.',
    'Осмотрите корпус, крепления и клеммы. Вздутие, трещины и следы электролита опасны. Не замыкайте выводы инструментом.');
  part('relay', 'Реле', 'Automotive relay',
    'Небольшой ток через обмотку управляет контактами силовой цепи, например цепи включения освещения.',
    'В монтажном блоке или на панели реле, часто под общей крышкой с предохранителями.',
    'У обычного электромагнитного реле четыре или пять выводов и схема на корпусе. У ножевого предохранителя два вывода.',
    'Сверьте напряжение катушки и расположение выводов. Проверьте потемнение пластика и коррозию ножек.');
  part('alternator', 'Генератор', 'Alternator',
    'При работающем двигателе питает бортовую сеть и заряжает аккумулятор.',
    'На кронштейне у переднего торца двигателя, обычно приводится ремнём.',
    'От стартера отличается шкивом и прорезями в корпусе, через которые видны обмотки.',
    'При заблокированном запуске осмотрите ремень, крепление и защитный колпачок силового вывода.');
  part('starter', 'Стартер', 'Starter motor',
    'Кратковременно вращает маховик, чтобы запустить двигатель.',
    'На стыке двигателя и коробки передач, возле зубчатого венца маховика.',
    'Рядом с цилиндрическим электродвигателем расположен меньший цилиндр тягового реле. На приводе шестерня, а у генератора шкив.',
    'Осмотрите крепление и изоляцию толстого питающего кабеля. Перед работой обесточьте цепь по инструкции машины.');
  part('fuse', 'Предохранитель', 'Blade fuse',
    'Разрывает цепь при чрезмерном токе, защищая проводку от перегрева.',
    'В блоке предохранителей. Показан ножевой тип для малых цепей.',
    'У этого предохранителя два плоских контакта с плавкой перемычкой в корпусе. Реле переключает цепь по команде.',
    'Сверьте номинал со схемой. Обрыв подтверждают проверкой снятого предохранителя. Ставить перемычку или больший номинал опасно.');
  group = 'Ходовая часть и привод';
  part('brake', 'Дисковый тормоз', 'Disc brake',
    'Колодки сжимают вращающийся диск в суппорте. Трение замедляет колесо.',
    'За колесом на ступице. Суппорт охватывает часть диска.',
    'В барабанном тормозе рабочая поверхность скрыта внутри барабана. У дискового механизма виден плоский кольцевой пояс.',
    'На остывшем узле ищите трещины, глубокие борозды и следы перегрева. Толщину диска и накладок сверяют с допусками изготовителя.');
  part('spring', 'Листовая рессора', 'Leaf spring',
    'Поддерживает массу машины и смягчает толчки от неровностей дороги.',
    'Между мостом и рамой грузовика. В средней части пакет часто удерживают стремянки.',
    'От пружины отличается изогнутыми плоскими листами, от балки моста — проушинами на концах коренного листа.',
    'Ищите треснувшие и смещённые листы, следы перемещения крепежа. Под неподпёртую машину не заходят.');
  part('driveshaft', 'Карданный вал', 'Driveshaft',
    'Передаёт крутящий момент между агрегатами с меняющимся углом между осями.',
    'Вдоль рамы между коробкой передач, раздаточной коробкой и ведущим мостом.',
    'От полуоси отличается длинной трубой с шарнирами у концов. Полуось обычно ведёт от дифференциала к колесу.',
    'После фиксации машины осмотрите трубу на вмятины, места крепления грузиков и уплотнения крестовин.');
  part('track', 'Гусеница', 'Crawler track',
    'Распределяет нагрузку по грунту и передаёт тягу от ведущего колеса.',
    'Вокруг ведущего колеса, катков и направляющего колеса ходовой тележки.',
    'У показанной стальной гусеницы на цепи закреплены широкие башмаки с грунтозацепами. У приводной цепи башмаков нет.',
    'На остановленной машине проверьте башмаки, болты и видимое провисание. Норму натяжения берут из инструкции конкретной модели.');
  window.atlasItems = parts;

  // Locally stored 960 px previews from Wikimedia Commons.
  function photo(id, src, file, author, caption, license='Public domain', cc='') {
    parts.find(p => p.id === id).photo = {src, file, author, caption, license,
      url:'https://commons.wikimedia.org/wiki/File:' + file,
      licenseUrl:cc ? 'https://creativecommons.org/licenses/'+cc+'/' : ''};
  }
  photo('engine','images/engine.jpg','OM_352.jpg','© Ra Boe / Wikipedia, обработка Johannes Maximilian','Дизель OM 352 в разрезе','CC BY-SA 3.0 DE','by-sa/3.0/de');
  photo('piston','images/piston.jpg','Piston_and_connecting_rod.jpg','Sonett72, обработка Ian Dunster','Поршень в сборе с шатуном');
  photo('rod','images/rod.jpg','Bielle.jpg','A7N8X','Три варианта шатуна','CC BY-SA 3.0','by-sa/3.0');
  photo('crankshaft','images/crankshaft.jpg','Crankshaft_jap_grayscale.jpg','Alex Kovach, обработка Saibo','Щёки, шейки и фланец коленвала','CC BY 2.0','by/2.0');
  photo('cylinder','images/cylinder.jpg','Blmexcavsm.jpg','Bureau of Land Management','Гидроцилиндры на стреле экскаватора');
  photo('filter','images/filter.jpg','Kfz-oelfilter-muenze.jpg','Nutzdatenbegleiter','Фильтр с резьбовым отверстием в центре','CC BY-SA 4.0','by-sa/4.0');
  photo('bearing','images/bearing.jpg','Wingquist_bearing00.jpg','Androstachys','Двухрядный шариковый подшипник','CC BY-SA 3.0','by-sa/3.0');
  photo('spanner','images/spanner.jpg','Kluc_ockoplochy.jpg','Baran Ivo','Открытый зев и накидная часть ключа');
  photo('brake','images/brake.jpg','Disk_brake_dsc03682.jpg','© 2005 David Monniaux','Суппорт охватывает край диска','CC BY-SA 3.0','by-sa/3.0');

  const ink='#27354d', dark='#62728e', steel='#b7c9df', light='#e3edf7', white='#fff',
    violet='#8066e8', lilac='#c4b5ff', gold='#ffbf55', teal='#5dbeb3';
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const path=(d,fill='none',width=2)=>`<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
  const box=(x,y,w,h,r=2,fill=steel)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const disk=(x,y,r,f=light)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const oval=(x,y,a,b,f=light)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const rot=(angle,s,x=120,y=80)=>`<g transform="rotate(${angle} ${x} ${y})">${s}</g>`;
  const at=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
  const radial=(x,y,n,s)=>repeat(n,i=>rot(i*360/n,s,x,y));
  function cog(x,y,r,n,f) {
    const points=[];
    for(let i=0;i<n;i++) for(const [q,h] of [[-.34,.82],[-.21,1],[.21,1],[.34,.82]]) {
      const a=(i+q)*Math.PI*2/n;
      points.push([+(x+r*h*Math.cos(a)).toFixed(1), +(y+r*h*Math.sin(a)).toFixed(1)]);
    }
    return path('M'+points.join('L')+'Z',f);
  }
  const eye=(x,y,r)=>disk(x,y,r,steel)+disk(x,y,r*.54,white);
  const hub=(x,y,r)=>disk(x,y,r,dark)+disk(x,y,r-5,steel)+disk(x,y,r*.36,gold);
  const peg=(x,y)=>disk(x,y,3,light);
  const art={};
  art.engine=box(39,50,150,67,6,dark)+path('M50 111H181L170 140H92L83 127H56Z',steel)
    +box(55,39,127,71,5,steel)+box(51,33,135,22,4,light)+box(64,19,110,16,5,violet)
    +box(76,14,20,6,1,dark)+box(186,62,12,56,2,steel)+box(197,53,11,74,3,dark)
    +repeat(4,i=>at(70+i*27,0,box(0,58,20,44,2,light)+box(3,66,14,22,1,dark)+peg(10,96)+disk(9,44,5,gold)))
    +path('M79 44V66Q79 74 88 74H180V60M106 44V74M133 44V74M160 44V74','none',7)
    +box(174,53,13,11,2,gold)+box(28,65,15,47,3,dark)+hub(45,64,17)+hub(49,105,22)+path('M30 56L28 98M62 63L71 103','none',4)+peg(109,128);
  art.piston=path('M68 33V130C84 147 156 147 172 130V33Z',steel)
    +path('M82 65V137L97 140V68Z',light,0)+path('M150 52V139L170 129V48Z',dark,0)
    +repeat(3,i=>at(0,i*11,path('M68 38C80 53 160 53 172 38V44C160 59 80 59 68 44Z',i===2?gold:dark)))
    +oval(120,32,52,14,light)+oval(120,32,30,8,dark)+oval(120,34,25,5,steel)
    +disk(120,101,20,light)+disk(120,101,15,dark)+disk(120,103,12,ink)+path('M72 123Q77 130 93 131M146 131Q162 130 168 123');
  art.rod=rot(-22, path('M47 59L79 62L166 70V90L79 98L47 101Z',steel)+path('M85 70L165 75V85L85 90Z',dark)
    +box(40,46,25,69,4,steel)+eye(59,80,36)+disk(59,80,26,light)+disk(59,80,22,white)
    +path('M53 44V58M53 103V116')+repeat(2,i=>box(38,44+62*i,12,10,1,gold))
    +eye(179,80,21)+disk(179,80,14,gold)+disk(179,80,10,white));
  art.crankshaft=box(17,71,17,18,2,dark)+box(204,71,17,18,2,dark)+repeat(4,i=>at(33+i*43,0, rot(i===1||i===2?180:0,
    box(0,45,33,19,3,light)+repeat(2,k=>at(k*23,0,path('M0 46Q5 36 11 46V72L14 96V108Q6 115 -3 108V96L0 72Z',steel)+box(-3,94,17,11,3,violet)))+box(34,69,9,22,1,light),17,80)))
    +box(11,74,13,12,2,steel)+box(211,56,11,48,3,steel)+box(222,70,7,20,2,dark);
  art.injector=rot(23,box(105,17,30,18,3,ink)+box(109,12,22,13,3,violet)+box(104,34,32,40,6,dark)
    +box(110,68,20,38,1,steel)+box(112,103,16,26,1,light)+box(114,127,12,6,1,gold)+path('M115 133H125L123 144H117Z',dark)
    +box(132,45,18,13,2,light)+box(143,42,9,19,1,gold)+box(100,63,40,11,2,steel)+box(99,77,42,8,1,light)
    +path('M113 38V56M121 38V56M114 91H126M114 97H126M116 108V122'));
  art.turbo=box(104,61,56,45,8,dark)+path('M158 38V18H202V74Q215 111 187 130Q158 146 126 116L129 48Z',dark)
    +box(153,14,54,12,3,gold)+disk(164,85,38,steel)+disk(164,85,28,dark)+box(135,45,11,81,5,gold)
    +path('M89 28H27V58H47C24 105 62 142 103 137C165 131 166 31 89 28Z',steel)+box(20,24,12,38,3,dark)
    +disk(93,83,44,light)+disk(93,83,36,ink)+radial(93,83,10,path('M91 84Q89 61 103 51Q91 53 84 63Z',lilac,1))
    +disk(93,83,9,gold);
  art.radiator=box(32,28,176,104,4,dark)
    +repeat(12,i=>path('M44 '+(40+i*7)+'H196','none',1))
    +repeat(20,i=>box(44+i*7.8,38,3,83,1,steel))
    +box(29,21,182,17,4,violet)+box(29,121,182,17,4,steel)
    +box(45,13,20,8,2,dark)+box(16,25,17,11,2,steel)+box(206,124,19,11,2,steel)
    +repeat(2,i=>box(26+177*i,38,11,83,1,light)+peg(31+177*i,46)+peg(31+177*i,113));
  art.fan=radial(120,80,7,path('M108 74Q84 34 99 19Q113 11 135 16Q118 33 130 72Z',steel)+path('M115 61Q101 36 108 23'))
    +disk(120,80,21,violet)+radial(120,80,5,peg(120,66))+disk(120,80,7,light);
  art.filter=rot(24,path('M73 41V125Q73 142 120 142Q167 142 167 125V41Z',violet)
    +path('M78 55V120Q77 127 93 132V59Z',lilac,0)+box(71,36,98,12,4,dark)+oval(120,37,49,21,steel)
    +oval(120,37,42,17,ink)+oval(120,37,37,14,light)+oval(120,37,13,6,dark)
    +repeat(8,i=>oval(120+27*Math.cos(i*.7854),37+10*Math.sin(i*.7854),4,2,dark))
    +repeat(7,i=>path('M'+(83+12*i)+' '+(111+Math.sin(i*.52)*12)+'v-26','none',3)));
  art.belt=rot(-18,path('M56 38H175A46 46 0 0 1 175 130H56A46 46 0 0 1 56 38Z',dark)
    +path('M56 49H175A32 32 0 0 1 175 113H56A32 32 0 0 1 56 49Z',white)
    +repeat(3,i=>at(0,i*4,path('M17 82Q16 43 56 43H175Q211 44 213 82','none',1)))
    +path('M15 88Q19 122 56 122H175Q208 122 218 88','none',3)
    +box(99,114,42,15,1,gold));


  art.spanner=rot(-23,path('M36 49Q65 44 73 68L169 69Q178 51 198 56Q224 63 216 89Q207 114 180 103L168 91L73 92Q53 121 23 103L50 94L54 73L30 65L17 73Q19 57 36 49Z',steel)
    +path('M75 76H164V84H75Z',light)+path('M185 65H200L208 80L200 95H185L176 80Z',white)
    +path('M78 84H161','none',3)+path('M52 54Q61 56 67 69'));
  art.bolt=rot(-21,box(49,60,155,40,1,steel)+box(28,45,33,70,3,dark)
    +box(28,59,33,41,1,light)+box(59,49,8,62,1,steel)
    +path('M67 68H121M67 94H119')+path('M119 59H203L213 66V94L203 101H119Z',light)
    +repeat(10,i=>path('M'+(119+i*9)+' 101l7 -42','none',3)));
  art.nut=path('M57 50L120 17L183 50V111L120 145L57 111Z',dark)
    +path('M57 50L120 82V145L57 111Z',steel)
    +path('M120 13L182 42L182 74L120 105L58 74L58 42Z',light)
    +oval(120,59,42,25,steel)+oval(120,59,35,21,dark)
    +repeat(3,i=>at(0,i*6,path('M88 57Q120 29 153 56','none',1.7)))
    +path('M96 74Q120 58 144 74Q120 87 96 74',white)+path('M62 86L115 112M125 112L177 87');
  // The liner is shown beside the piston as a visual comparison.
  art.liner=path('M73 38V124C73 150 167 150 167 124V38Z',steel)
    +path('M81 42V130L94 136V52Z',light,0)+path('M147 52V137L164 128V49Z',dark,0)
    +repeat(2,i=>at(0,19*i,path('M73 98C73 122 167 122 167 98V102C167 126 73 126 73 102Z',dark)))
    +path('M65 33V41C65 69 175 69 175 41V33Z',dark)
    +oval(120,33,55,20,light)+oval(120,33,43,15,dark)
    +path('M87 42Q120 29 153 42Q120 54 87 42Z',white);
  art.bearing=disk(120,80,65,dark)+disk(120,80,61,light)+disk(120,80,53,ink)
    +radial(120,80,12,disk(120,38,10.5,steel)+disk(117,35,3,white))
    +disk(120,80,31,light)+disk(120,80,24,dark)+disk(120,80,21,white);
  art.gear=cog(120,80,67,18,steel)+disk(120,80,49,light)
    +radial(120,80,6,disk(120,44,8,dark))+disk(120,80,23,steel)
    +path('M114 68V61H126V68A14 14 0 1 1 114 68Z',white);
  art.cylinder=box(20,71,193,18,2,dark)+eye(25,80,17)+box(44,56,103,48,4,violet)
    +box(44,65,103,10,2,lilac)+box(141,69,61,22,1,steel)+box(145,72,50,6,1,white)
    +box(136,54,15,52,2,dark)+box(151,64,6,32,1,gold)+eye(211,80,17)
    +repeat(2,i=>at(i*72,0,box(52,45,12,11,2,steel)+box(49,42,18,5,1,dark)))+box(41,54,8,52,2,steel);
  art.pump=box(23,68,194,24,2,dark)+box(40,35,160,90,11,steel)
    +path('M119 52A38 38 0 1 0 119 108A38 38 0 1 0 119 52',ink)
    +repeat(2,i=>peg(51,46+i*68)+peg(189,46+i*68))
    +cog(91,80,32,12,lilac)+rot(15,cog(149,80,32,12,gold),149,80)
    +eye(91,80,13)+eye(149,80,10)+box(21,62,9,36,1,steel)+box(210,62,9,36,1,steel);
  art.hose=path('M70 44H164C222 44 222 121 164 121H76','none',22)
    +`<path d="M70 41H164C222 41 222 118 164 118H76" stroke="${dark}" stroke-width="5" fill="none"/>`
    +repeat(2,i=>at(0,i*77,box(31,36,56,16,1,light)+box(27,30,25,28,3,gold)+box(62,31,33,26,2,steel)+path('M27 37H52M27 51H52M70 31V57M76 31V57M82 31V57M88 31V57')));
  art.valve=box(30,67,180,61,5,dark)+repeat(3,i=>at(i*47,0,
    box(67,29,8,37,1,steel)+box(63,14,16,29,6,ink)+box(59,57,24,19,2,steel)
    +box(49,70,44,64,3,steel)+eye(71,87,12)+eye(71,117,12)
    +box(62,134,18,8,1,violet)))+peg(39,80)+peg(201,116);
  art.battery=box(40,49,160,88,5,dark)+box(35,128,170,11,2,ink)
    +box(36,41,168,17,3,ink)+path('M36 41L53 25H187L204 41Z',steel)
    +box(58,19,21,17,4,gold)+box(162,19,21,17,4,dark)+box(88,28,64,8,3,light)
    +box(69,68,102,49,3,lilac)+path('M123 72L105 94H118L114 113L136 87H123Z',gold)
    +path('M48 75H62M55 68V82M178 75H192','none',4)
    +repeat(3,i=>path('M'+(46+i*7)+' 89v29M'+(180+i*7)+' 89v29'));
  art.relay=box(70,49,88,64,1,dark)+path('M158 49L183 28V93L158 113Z',ink)
    +path('M70 49L95 28H183L158 49Z',steel)
    +box(66,108,96,9,1,ink)+path('M162 108L187 87V96L162 117Z',dark)
    +repeat(3,i=>box(77+i*30,117,12,22,1,gold)+disk(83+i*30,133,2,white))
    +path('M170 111L181 102V123L170 132Z',gold)
    +box(84,59,57,40,3,light)+path('M93 65V92M93 72H101V85H93M119 66V73M119 92V88L132 75');
  art.alternator=path('M96 39H159L202 64V103L153 125H96Z',steel)+box(128,23,20,19,3,dark)+peg(138,31)
    +box(138,114,23,22,5,dark)+peg(149,129)
    +repeat(4,i=>box(136+12*i,49+2*i,7,54-2*i,2,ink))
    +disk(99,80,55,dark)+disk(99,80,50,light)
    +radial(99,80,12,box(94,34,10,16,3,ink)+path('M99 38V46',gold))
    +disk(99,80,28,steel)+disk(90,80,26,dark)+disk(82,80,25,ink)+hub(75,80,24)+box(191,67,19,18,2,gold);
  art.starter=box(40,65,146,60,16,dark)+box(75,65,89,60,4,steel)
    +box(80,73,73,10,2,light)+box(155,64,12,62,2,ink)+box(171,85,45,22,3,steel)
    +repeat(4,i=>box(192,79+9*i,18,6,1,dark))
    +path('M168 65H197L215 78H181L181 114H215L196 125H168Z',light)
    +box(92,29,79,34,7,violet)+box(89,29,15,34,3,ink)
    +box(74,32,15,8,1,gold)+box(74,51,15,8,1,gold)+box(50,64,13,62,3,ink);
  art.fuse=box(79,84,18,56,2,steel)+box(143,84,18,56,2,steel)
    +box(63,36,114,65,3,lilac)+box(58,22,124,16,2,violet)
    +box(78,46,20,55,2,light)+box(142,46,20,55,2,light)
    +path('M98 57H107L112 79Q120 89 128 79L133 57H142','none',5)+peg(88,120)+peg(152,120);
  art.brake=disk(110,80,65,dark)+disk(110,80,60,steel)+disk(110,80,55,light)+disk(110,80,50,steel)
    +disk(110,80,36,dark)+disk(110,80,32,light)+radial(110,80,6,disk(110,57,4,ink))+eye(110,80,15)
    +path('M149 29Q164 23 181 37Q202 73 187 112L175 124L146 113L140 97Q154 70 136 50Z',violet)
    +path('M152 49Q171 73 156 104L176 110Q191 75 173 44Z',lilac)+peg(156,38)+peg(166,114);
  art.spring=repeat(5,i=>path('M'+(23+i*16)+' '+(48+i*13)+'Q120 '+(123+i)+' '+(217-i*16)+' '+(48+i*13),'none',6))
    +eye(26,45,13)+eye(214,45,13)+box(104,79,32,40,3,violet)+box(95,114,50,8,1,steel)
    +path('M111 83V119M129 83V119','none',4);
  art.driveshaft=rot(-19,box(25,72,190,16,5,dark)+box(57,64,126,32,3,steel)+box(63,69,111,7,1,light)
    +repeat(2,i=>rot(i*180,box(14,55,10,50,2,steel)+box(23,64,15,32,2,dark)
    +path('M60 64H40Q26 79 40 96H60Z',light)+eye(42,80,11)+box(60,62,9,36,2,violet))));
  art.track=path('M52 31H186A46 46 0 0 1 186 123H52A46 46 0 0 1 52 31Z',dark)
    +path('M52 44H186A33 33 0 0 1 186 110H52A33 33 0 0 1 52 44Z',light)
    +cog(52,77,32,14,gold)+hub(52,77,18)+hub(186,77,31)+repeat(3,i=>hub(91+28*i,96,13))
    +repeat(9,i=>box(52+15*i,25,13,11,1,steel)+box(52+15*i,118,13,11,1,steel))
    +repeat(8,i=>rot(-11-i*22.5,box(45,25,13,11,1,steel),52,77)+rot(11+i*22.5,box(179,25,13,11,1,steel),186,77));
  window.partArt=id=>`<svg class="at-art" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 240 160" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${art[id]||art.gear}</svg>`;


  const lookup=id=>parts.find(p=>p.id===id);
  const photos=parts.filter(p=>p.photo);
  const normalize=s=>s.trim().toLowerCase().replaceAll('ё','е');
  const aliases={spanner:'spanner гаечный ключ',cylinder:'гидравлический цилиндр',engine:'двс мотор',
    battery:'акб аккумулятор',crankshaft:'коленвал',turbo:'турбина',valve:'распределитель золотник',
    pump:'гидравлический насос',hose:'рвд шланг',brake:'тормозной диск суппорт',filter:'фильтр масла',
    driveshaft:'кардан',belt:'ремень генератора',alternator:'генератор переменного тока'};
  const credit=p=>`<figcaption class="at-credit"><strong>${p.caption}</strong>
    <a href="${p.url}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · ${p.author} ·
    ${p.licenseUrl?`<a href="${p.licenseUrl}" target="_blank" rel="noopener noreferrer">${p.license}</a>`:p.license}</figcaption>`;
  const imageFor=(p,photo=false,hidden=false)=>photo
    ? `<img src="${p.photo.src}" alt="${hidden?'Фотография для задания':p.photo.caption}">`
    : window.partArt(p.id);
  const modes=['Карточки','Тест по схемам','Тест по фото','Разбор фотографий'];
  const prompts={
    engine:'Какой агрегат показан целиком в разрезе?',
    piston:'Что находится в верхней части снимка, над шатуном?',
    rod:'Какая деталь слева имеет две головки разного размера?',
    crankshaft:'Что это за вал с противовесами?',
    cylinder:'Что меняет положение стрелы экскаватора?',
    filter:'Какая сменная деталь двигателя показана рядом с монетой?',
    bearing:'Как называется этот узел с двумя рядами шариков?',
    spanner:'Как называется этот инструмент?',
    brake:'Какой механизм с красным суппортом виден на фото?'
  };
  window.renderAtlas=function(root,detail='') {
    const {get,set,shuffle,icon,modal}=window.Lab;
    const state={seen:[],errors:[],attempts:0,total:0,correct:0,best:0,last:0,...get('atlas',{})};
    for(const key of ['seen','errors']) state[key]=Array.isArray(state[key])?[...new Set(state[key].filter(lookup))]:[];
    const save=()=>set('atlas',state);
    root.innerHTML=`<section class="at-section"><div class="tabs">${modes.map((label,i)=>`<button data-mode="${i}">${label}</button>`).join('')}
      <button data-go="damage">Дефектовка по фото</button><span class="muted at-progress"></span></div><div class="at-body"></div></section>`;
    const mount=root.firstElementChild, body=mount.querySelector('.at-body');
    const buttons=mount.querySelectorAll('[data-mode]');
    let query='', category='', onlyPhoto=false, visible=parts, mode=0, queue=[], step=0, missed=[], answered=false;
    function update() {
      mount.querySelector('.at-progress').textContent=mode
        ? (state.attempts?`Лучший результат · ${state.best}%`:'')
        : `Просмотрено · ${state.seen.length} из ${parts.length}`;
    }
    function remember(item) {
      if(state.seen.includes(item.id)) return;
      state.seen.push(item.id);save();update();
      const tick=body.querySelector(`[data-view="${item.id}"] .at-seen`);
      if(tick) tick.hidden=false;
    }
    function show(item,list=visible,byPhoto=false) {
      remember(item);
      const pos=list.indexOf(item), hasPhoto=!!item.photo, n=list.length;
      const pane=modal(item.ru,`<div class="at-detail">
        <div class="at-media"><figure></figure>
          ${hasPhoto?'<div class="tabs"><button data-draw>Схема</button><button data-photo>Фото</button></div>':''}
          ${item.id==='piston'?`<aside class="at-compare">${window.partArt('liner')}<p><strong>Гильза цилиндра</strong><br>Полая втулка, внутри которой движется поршень.</p></aside>`:''}
        </div>
        <div class="at-info"><div class="eyebrow">${item.group}</div>
          <div lang="en" class="at-en">${item.en}</div>
          <p>${item.purpose}</p><h3>Где искать</h3><p>${item.where}</p>
          <h3>Как отличить</h3><p>${item.compare}</p>
          <h3>На что смотреть</h3><p>${item.check}</p><button class="btn light" data-at-memo>В мои карточки</button>
        </div>
        </div>${n>1?`<div class="at-nav"><button class="btn" data-prev>${icon('back',16)} Назад</button>
        <span class="muted">${pos+1} из ${n}</span>
        <button class="btn primary" data-next>Далее ${icon('next',16)}</button></div>`:''}`);
      function display(usePhoto) {
        pane.querySelector('figure').innerHTML=`<div class="at-illustration">${imageFor(item,usePhoto)}</div>`+(usePhoto?credit(item.photo):'');
        if(hasPhoto) {
          pane.querySelector('[data-draw]').classList.toggle('active',!usePhoto);
          pane.querySelector('[data-photo]').classList.toggle('active',usePhoto);
        }
      }
      pane.querySelector('[data-at-memo]').onclick=()=>Memo.open({context:'Атлас · '+item.group,question:item.ru+' — как называется по-английски, где находится и для чего служит?',answer:item.en+'. '+item.purpose+' '+item.where,source:'#atlas/'+item.id});
      display(hasPhoto&&byPhoto);
      if(hasPhoto){
        pane.querySelector('[data-draw]').onclick=()=>display(false);
        pane.querySelector('[data-photo]').onclick=()=>display(true);
      }
      if(n>1){
        pane.querySelector('[data-prev]').onclick=()=>show(list[(pos+n-1)%n],list,byPhoto);
        pane.querySelector('[data-next]').onclick=()=>show(list[(pos+1)%n],list,byPhoto);
      }
    }
    function catalog(){
      body.innerHTML=`<div class="at-filters"><label class="at-search">${icon('search',19)}
        <input type="search" placeholder="Поиск по названию на русском или английском" aria-label="Поиск по атласу"></label>
        <select aria-label="Выберите группу"><option value="">Все группы</option>
          ${[...new Set(parts.map(item=>item.group))].map(g=>`<option>${g}</option>`).join('')}</select>
        <label class="at-photo-filter"><input type="checkbox"> Только с фото</label></div>
        <div class="at-results" aria-live="polite"></div>`;
      const search=body.querySelector('input[type=search]'), select=body.querySelector('select'), check=body.querySelector('input[type=checkbox]');
      search.value=query;select.value=category;check.checked=onlyPhoto;
      function refresh(){
        query=search.value; category=select.value; onlyPhoto=check.checked;
        const words=normalize(query).split(/\s+/);
        visible=parts.filter(p=>!category||p.group===category).filter(p=>!onlyPhoto||p.photo).filter(p=>{
          const text=normalize([p.ru,p.en,aliases[p.id]].join(' '));
          return words.every(w=>text.includes(w));
        });
        body.querySelector('.at-results').innerHTML=visible.length
          ? `<div class="at-grid">${visible.map(item=>`<button class="panel at-item" data-view="${item.id}">
            <span class="at-preview">${imageFor(item,onlyPhoto)}
              <span class="at-seen" title="Просмотрено" ${state.seen.includes(item.id)?'':'hidden'}>${icon('check',15)}</span>
              ${item.photo&&!onlyPhoto?'<span class="at-chip">Фото</span>':''}
            </span>
            <strong>${item.ru}</strong><span lang="en" class="muted">${item.en}</span>
          </button>`).join('')}</div>`
          : `<div class="panel"><h3>Ничего не найдено</h3><p class="muted">Попробуйте другое название или выберите все группы.</p><div class="flow-btns"><button class="btn" data-reset>Сбросить фильтры</button></div></div>`;
      }
      search.oninput=select.onchange=check.onchange=refresh;
      refresh();
    }
    let retryOnly=false;
    function begin(pool,retry=false) {
      retryOnly=retry;
      queue=shuffle(pool).slice(0,10);step=0;missed=[];
      question();
    }
    function question(){
      answered=false;
      const target=queue[step];
      // The piston photograph also shows a complete connecting rod.
      const distractors=shuffle(parts.filter(p=>p!==target && !(mode===2&&target.id==='piston'&&p.id==='rod')));
      const near=distractors.filter(p=>p.group===target.group);
      const options=shuffle([target,...near.slice(0,2),...distractors.filter(p=>p.group!==target.group).slice(0,1)]);
      body.innerHTML=`<section class="panel at-quiz">
        <div class="at-quiz-head"><span class="eyebrow">Вопрос ${step+1} из ${queue.length}</span>
          <span class="muted">Верно · ${step-missed.length}</span></div>
        <progress max="${queue.length}" value="${step}"></progress>
        <div class="at-question">
          <figure><div class="at-illustration">${imageFor(target,mode===2,true)}</div></figure>
          <div class="at-answers"><h2 tabindex="-1">${mode===2?prompts[target.id]:'Что изображено на схеме?'}</h2>
          ${options.map((p,i)=>`<button class="btn" data-answer="${p.id}"><span>${i+1}</span>${p.ru}</button>`).join('')}</div>
        </div>
        <div class="at-feedback" role="status"></div></section>`;
      if(step>0) {
        body.querySelector('h2').focus({preventScroll:true});
        if(body.getBoundingClientRect().top<0)body.scrollIntoView({block:'start'});
      }
    }
    function answer(chosen) {
      if(answered) return;
      answered=true;
      const target=queue[step], good=target===chosen, done=step+1===queue.length;
      if(good) {
        state.correct++;
        state.errors=state.errors.filter(id=>id!==target.id);
      } else {
        missed.push(target);
        if(!state.errors.includes(target.id)) state.errors.push(target.id);
      }
      state.total++;
      if(done){
        state.attempts++;
        state.last=Math.round(100*(queue.length-missed.length)/queue.length);
        if(!retryOnly)state.best=Math.max(state.best,state.last);
      }
      save();update();
      body.querySelectorAll('[data-answer]').forEach(btn=>{
        btn.disabled=true;
        if(btn.dataset.answer===target.id)btn.classList.add('at-right');
        if(!good&&btn.dataset.answer===chosen.id)btn.classList.add('at-wrong');
      });
      body.querySelector('progress').value=step+1;
      body.querySelector('.at-quiz-head .muted').textContent='Верно · '+(step+1-missed.length);
      if(mode===2) body.querySelector('figure').insertAdjacentHTML('beforeend',credit(target.photo));
      body.querySelector('.at-feedback').innerHTML=`<div class="at-explain">
        <strong>${good?'Верно!':'Ошибка.'} Это ${target.ru.toLowerCase()} · <span lang="en">${target.en}</span></strong>
        <p>${target.compare}</p>
        <div class="flow-btns"><button class="btn primary" data-forward>${done?'Результаты':'Дальше'} ${icon('next',18)}</button>
        <button class="btn" data-view="${target.id}">Открыть карточку</button></div></div>`;
      body.querySelector('[data-forward]').focus({preventScroll:true});
      body.querySelector('.at-feedback').scrollIntoView({block:'nearest'});
    }
    function results(){
      const errors=state.errors.map(lookup).filter(p=>mode===1||p.photo);
      body.innerHTML=`<section class="panel at-summary">
        <p class="eyebrow">${retryOnly?'Повторение ошибок · вне общего зачёта':'Тест завершён'}</p>
        <h2>${queue.length-missed.length} из ${queue.length} верно · ${state.last}%</h2>
        <p>${missed.length?'Откройте карточку, чтобы разобрать ошибку.':'Вы узнали все детали в этом тесте.'}</p>
        ${missed.length?`<div class="at-missed">${missed.map(p=>`<button data-view="${p.id}">${imageFor(p)} ${p.ru} ${icon('next',16)}</button>`).join('')}</div>`:''}
        <div class="flow-btns">
          <button class="btn primary" data-restart>Новый тест</button>
          ${errors.length?`<button class="btn" data-repeat>Повторить ошибки · ${errors.length}</button>`:''}
          <button class="btn" data-catalog>К карточкам</button>
        </div>
      </section>`;
    }
    let imageIndex=Number(detail.match(/^study-(\d+)$/)?.[1])||0;
    function photoLesson(){
      const {esc}=Lab;
      if(!extraPhotos[imageIndex])imageIndex=0;
      const p=extraPhotos[imageIndex];
      body.innerHTML=`<section class="panel photo-skill">
       <label>Фотография <select aria-label="Выбрать снимок">${extraPhotos.map((v,i)=>'<option value="'+i+'" '+(i===imageIndex?'selected':'')+'>'+(i+1)+'. '+esc(v.title)+'</option>').join('')}</select></label>
       <div class="photo-body"><figure><button class="photo-zoom" aria-label="Увеличить фото"><img src="${p.src}" alt="${esc(p.title)}"></button>${credit(p)}</figure>
       <div><span class="eyebrow">${imageIndex+1} из ${extraPhotos.length}</span><h2>${esc(p.title)}</h2><b lang="en">${esc(p.en)}</b>
       <p>${esc(p.caption)}</p><div class="learn-box"><strong>${esc(p.question)}</strong><p>Сначала ответьте вслух или запишите свою версию.</p>
       <textarea rows="2" aria-label="Моя версия" placeholder="Черновик для самопроверки"></textarea><details><summary>Сверить с разбором</summary><p>${esc(p.answer)}</p>
       <button class="text-link" data-keep>Сохранить в карточки</button></details></div>
       <div class="flow-btns"><button class="btn" data-photo-step="-1">Назад</button><button class="btn primary" data-photo-step="1">Далее →</button></div>
       </div></div></section>`;
      body.querySelector('select').onchange=e=>{imageIndex=+e.target.value;photoLesson()};
      body.querySelector('.photo-zoom').onclick=()=>modal(p.title,'<img src="'+p.src+'" alt="'+esc(p.title)+'">'+credit(p));
      body.querySelector('[data-keep]').onclick=()=>Memo.open({context:p.title,question:p.question,answer:p.answer,example:body.querySelector('textarea').value.slice(0,850),source:'#atlas/study-'+imageIndex});
      body.querySelectorAll('[data-photo-step]').forEach(b=>b.onclick=()=>{imageIndex=(imageIndex+Number(b.dataset.photoStep)+extraPhotos.length)%extraPhotos.length;photoLesson();mount.scrollIntoView({block:'start'})});
    }
    function switchMode(i) {
      mode=i;
      buttons.forEach(btn=>{
        const active=+btn.dataset.mode===mode;
        btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));
      });
      update();
      if(mode===3){mount.querySelector('.at-progress').textContent='';photoLesson()}else if(mode===0)catalog();else begin(mode===1?parts:photos);
    }
    buttons.forEach(btn=>btn.onclick=()=>{if(+btn.dataset.mode!==mode)switchMode(+btn.dataset.mode)});
    body.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const d=b.dataset;
      if('view' in d)show(lookup(d.view),mode?[lookup(d.view)]:visible,mode===2||(!mode&&onlyPhoto));
      if('answer' in d)answer(lookup(d.answer));
      if('forward' in d&&answered){step++;if(step===queue.length)results();else question()}
      if('restart' in d)switchMode(mode);
      if('catalog' in d)switchMode(0);
      if('repeat' in d)begin(state.errors.map(lookup).filter(p=>mode===1||p.photo),true);
      if('reset' in d){query=category='';onlyPhoto=false;catalog()}
    };
    switchMode(detail==='quiz'?1:detail==='photo'?2:detail.startsWith('study-')?3:0);
    if(lookup(detail))show(lookup(detail));
  };
})();
