'use strict';
(() => {
  const {icon,shuffle,esc}=Lab;
  const views=[
    ['side','Сбоку','Левый борт. Кабина и колёса показаны в разрезе.'],
    ['top','Сверху','Смотрим сквозь крышу. Левый борт внизу.'],
    ['bottom','Снизу','Смотрим от земли вверх. Левый борт теперь вверху.']
  ];
  // The front of the vehicle stays on the left. The bottom view mirrors the
  // transverse axis, including the tank, steering box and brake chamber.
  const parts=[
    {id:'radiator',ru:'Радиатор',en:'Radiator',side:[88,210],plan:[88,208],
      where:'За передней решёткой, перед мотором. Рядом могут стоять другие теплообменники.',
      job:'Отдаёт воздуху тепло охлаждающей жидкости двигателя.',
      clue:'При перегреве проверь по записям, в каких условиях росла температура. Грязные соты мешают потоку воздуха. Пробку горячей системы не открывай.',
      task:'Перед мотором забиты соты. Найди узел, через который охлаждающая жидкость отдаёт тепло воздуху.'},
    {id:'block',ru:'Дизельный двигатель',en:'Diesel engine',side:[182,198],plan:[179,211],
      where:'На этом тягаче он под кабиной, между радиатором и сцеплением.',
      job:'Сгорание топлива двигает поршни. Через шатуны они вращают коленчатый вал. Блок служит основой двигателя.',
      clue:'Стартер крутит, но мотор не запускается. Сначала уточни, есть ли топливо и какие сообщения выдала панель. Трубки высокого давления не ослабляй.',
      task:'Где поршни через шатуны вращают коленчатый вал? Найди весь агрегат.',leaf:'Блок цилиндров'},
    {id:'inputshaft',ru:'Коробка передач',en:'Gearbox',side:[305,230],plan:[306,220],
      where:'За сцеплением. Входной вал получает вращение от диска сцепления, выходной соединён с карданом.',
      job:'Первая передача даёт колёсам больше тяги при малой скорости. Более высокие передачи позволяют ехать быстрее при тех же оборотах мотора.',
      clue:'Передача не включается. Выясни, проблема с одной ступенью или со всеми. Во втором случае среди возможных причин есть привод сцепления.',
      task:'Водитель жалуется на одну конкретную передачу. В каком агрегате выбирают передаточное отношение?',leaf:'Первичный вал КПП'},
    {id:'rail',ru:'Лонжерон рамы',en:'Frame rail',side:[469,226],plan:[466,169],
      where:'Одна из двух длинных балок вдоль машины. Между ними стоят поперечины.',
      job:'Вместе с другой балкой несёт кабину, силовые агрегаты и нагрузку от полуприцепа.',
      clue:'Ржавая полоска от отверстия может быть следом трещины. Сообщи мастеру и останови эксплуатацию до оценки. Сверление и сварка требуют процедуры изготовителя.',
      task:'Есть след трещины у кронштейна. Покажи продольную несущую балку, на которой он закреплён.'},
    {id:'saddle',ru:'Седло',en:'Fifth wheel',side:[620,186],plan:[599,219],
      where:'Площадка над ведущими мостами. Прорезь для шкворня полуприцепа открывается назад.',
      job:'Принимает вес передней части полуприцепа и удерживает его шкворень замком. Соединение допускает поворот.',
      clue:'Если есть сомнение, что замок закрылся, выезжать нельзя. Нужна проверка сцепки по инструкции. Не стой между машинами.',
      task:'Шкворень полуприцепа должен попасть в замок. На какой площадке тягача этот замок?'},
    {id:'hub',ru:'Ступица',en:'Wheel hub',side:[701,302],plan:[701,307],
      where:'В центре колеса, на конце моста. Здесь показана левая ступица заднего моста.',
      job:'К ней крепится колесо. Подшипники позволяют ей вращаться относительно неподвижной цапфы.',
      clue:'На одном колесе перегрев. Причина возможна и в подшипнике, и в тормозе. Останови эксплуатацию и сообщи мастеру. Не трогай горячие детали.',
      task:'Найди узел на конце моста, к которому крепится колесо и в котором работают подшипники.'},
    {id:'steering',ru:'Рулевой механизм',en:'Steering gear',side:[115,270],plan:[116,281],
      where:'На раме у переднего моста, со стороны водителя. Здесь руль слева.',
      job:'Преобразует поворот руля в движение рычага. Через тяги тот поворачивает передние колёса.',
      clue:'Руль стал поворачиваться с задержкой. Люфт возможен как в механизме, так и в тягах. Выезд до проверки запрещён.',
      task:'Какой механизм передаёт движение от рулевого вала к рычагу и тягам передних колёс?'},
    {id:'clutch',ru:'Сцепление',en:'Clutch',side:[242,228],plan:[242,220],
      where:'Между маховиком двигателя и коробкой передач, внутри колоколообразного корпуса.',
      job:'Ненадолго разъединяет мотор и коробку. При плавном соединении помогает тронуться без рывка.',
      clue:'Обороты растут, скорость почти не меняется. Уточни, была ли передача включена и не буксовали ли колёса. Специально провоцировать пробуксовку нельзя.',
      task:'Найди узел, который разъединяет двигатель и коробку при переключении передачи.',leaf:'Ведомый диск'},
    {id:'tank',ru:'Топливный бак',en:'Fuel tank',side:[392,283],plan:[393,318],
      where:'В этом примере слева снаружи рамы, за кабиной. На других машинах баков может быть два.',
      job:'Хранит дизельное топливо. Отсюда оно идёт в систему питания двигателя.',
      clue:'Под машиной пятно с запахом дизтоплива. Останови двигатель, исключи источники огня и сообщи об утечке. Пятно под баком может быть и от шланга.',
      task:'Где на этом тягаче запас дизтоплива? Найди ёмкость снаружи рамы.'},
    {id:'prop',ru:'Карданный вал',en:'Propeller shaft',side:[482,276],plan:[470,220],
      where:'Длинный вал от КПП к среднему мосту. Короткий вал соединяет средний мост с задним.',
      job:'Передаёт вращение под меняющимся углом, пока мосты двигаются на подвеске.',
      clue:'При смене тяги на движение накатом слышен удар. Возможны зазоры в шарнирах или в мосту. К вращающемуся валу не приближайся.',
      task:'Найди длинный вал с шарнирами, который передаёт вращение от коробки к среднему мосту.'},
    {id:'diff',ru:'Межколёсный дифференциал',en:'Axle differential',side:[551,302],plan:[551,220],
      where:'Внутри утолщённой части ведущего моста. Здесь отмечен средний мост.',
      job:'Передаёт момент полуосям. В повороте внешнее колесо проходит больший путь и может вращаться быстрее внутреннего.',
      clue:'Скручивание трансмиссии в повороте на твёрдой дороге бывает при включённой блокировке. Уточни, что показывал индикатор. Не повторяй манёвр ради проверки.',
      task:'В повороте колёса одного ведущего моста идут с разной скоростью. Какой механизм это позволяет?'},
    {id:'chamber',ru:'Тормозная камера',en:'Brake chamber',side:[654,302],plan:[661,280],
      where:'Рядом с колёсным тормозом. Здесь показана камера слева на заднем мосту.',
      job:'При торможении давление воздуха перемещает диафрагму и шток. Шток передаёт усилие механизму тормоза.',
      clue:'Шипение при нажатии на педаль может идти от камеры или её подвода. Машину не выпускать. Камеру с пружинным энергоаккумулятором не вскрывай.',
      task:'В каком узле рядом с колесом сжатый воздух перемещает шток рабочего тормоза?'}
  ];

  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const group=(id,body)=>`<g data-tv-piece="${id}">${body}</g>`;
  function wheel(x,cut){
    return `<g transform="translate(${x} 302)">
      <circle r="60" fill="#34405a"/><circle r="54" fill="none" stroke="#53607a" stroke-width="3"/>
      <circle r="39" fill="#d9e2ed"/><circle r="32" fill="#889baf"/>
      ${repeat(9,i=>`<circle cx="0" cy="-26" r="3.3" transform="rotate(${i*40})" fill="#465777"/>`)}
      <circle r="19" fill="#d9e2ed"/>
      ${cut?'<path d="M-56 24A61 61 0 0 1 24 -56L14 25Z" fill="#eff7fb" fill-opacity=".82" stroke-dasharray="4 5"/>':''}
    </g>`;
  }
  function side(){
    return `<path d="M29 364H832" stroke="#97a8c0"/>
      <path d="M72 201V127Q75 83 108 78L230 70Q259 70 271 92L280 124V219L244 243H92Z" fill="#9fb8cb"/>
      <path d="M54 246V155L78 99Q82 92 96 92H254Q264 92 264 102V236H244L212 255H99L92 287H56Z" fill="#c1d6e7"/>
      <path d="M64 155L83 106H98L94 155ZM108 106H188V155H103ZM197 106H250V155H197Z" fill="#526b87"/>
      <path d="M95 168H258V184H96ZM63 184H76V230H63Z" fill="#f7fbff"/>
      <path d="M100 156V97H194V228M102 116H80V151M169 165H185M208 165H249M77 194H101" fill="none" stroke-width="4"/>
      <rect x="69" y="120" width="12" height="32" rx="4" fill="#445169"/>
      <path d="M45 254H91L85 286H45ZM741 255H800V278H760Z" fill="#7992ab"/>
      <rect x="51" y="261" width="24" height="12" rx="3" fill="#fff5b0"/>
      <path d="M783 259H800V274H783Z" fill="#d66950"/>
      ${group('rail',`<rect x="91" y="211" width="702" height="31" rx="3" fill="#7f94ae"/>
        <path d="M92 217H786M92 237H786" stroke="#bbcede"/>
        ${repeat(15,i=>`<circle cx="${362+i*30}" cy="226" r="3" fill="#405574"/>`)}`)}
      ${group('saddle',`<path d="M552 203H680L658 188H575ZM543 203H705V211H543Z" fill="#667791"/>
        <path d="M541 175H672L709 192L700 198L660 188H541Z" fill="#4c637f"/><circle cx="617" cy="195" r="8" fill="#aabdd4"/>`)}
      <path d="M114 285Q125 221 187 227Q246 227 254 289M483 292Q492 230 548 230H701Q762 230 772 286" stroke-width="8" fill="none"/>
      ${wheel(182,true)}${wheel(551,true)}${wheel(701,false)}
      ${group('hub','<circle cx="701" cy="302" r="14" fill="#99b4ca"/>')}
      ${group('radiator',`<rect x="78" y="174" width="20" height="73" rx="4" fill="#60bcb8"/>
        ${repeat(8,i=>`<path d="M81 ${183+i*8}h14" stroke="#2f747e"/>`)}
        <path d="M99 178Q130 166 137 198M99 237H153" fill="none" stroke="#35958f" stroke-width="7"/>`)}
      ${group('block',`<path d="M131 191H221L230 211V248H211L206 266H147L141 242H122V209Z" fill="#f6b453"/>
        <rect x="127" y="178" width="91" height="17" rx="6" fill="#ffcd7a"/>
        ${repeat(6,i=>`<path d="M${143+i*13} 199v21" stroke="#936438" stroke-width="4"/>`)}
        <circle cx="132" cy="228" r="14" fill="#d79847"/><circle cx="164" cy="238" r="10" fill="#ffc777"/>
        <path d="M121 205H115V239" stroke-width="6"/>`)}
      ${group('clutch','<path d="M226 193H239L263 207V250L243 260H226Z" fill="#d79353"/><path d="M239 194V259M248 202V255" stroke="#fff1c2" stroke-width="4"/>')}
      ${group('inputshaft',`<path d="M263 201H314L337 217H352V245H331L321 259H263Z" fill="#ffcb7a"/>
        ${repeat(5,i=>`<path d="M${272+i*10} 209v39" stroke="#b7864f" stroke-width="4"/>`)}
        <path d="M336 220v23" stroke-width="5"/>`)}
      ${group('steering','<path d="M115 263L183 300M154 159L117 262" stroke-width="6" fill="none"/><rect x="98" y="253" width="33" height="34" rx="8" fill="#9ecfc2"/><circle cx="115" cy="270" r="9" fill="#60a29f"/>')}
      ${group('prop','<path d="M352 231L536 290" stroke-width="17"/><path d="M352 231L536 290" stroke="#f4ad5e" stroke-width="11"/><path d="M366 233L362 245M507 275L503 286" stroke-width="7"/>')}
      <path d="M569 300H652" stroke-width="15"/><path d="M569 300H652" stroke="#ffba61" stroke-width="9"/>
      ${group('tank',`<rect x="350" y="248" width="94" height="70" rx="13" fill="#c7d7e7"/>
        <path d="M362 265H433" stroke="#edf4fb" stroke-width="6"/><path d="M365 248V318M427 248V318" stroke-width="7"/>
        <rect x="377" y="243" width="16" height="6" rx="3" fill="#516682"/>`)}
      ${group('diff','<circle cx="551" cy="302" r="26" fill="#ffc167"/><circle cx="551" cy="302" r="18" fill="#de9b4c"/><path d="M534 302H568M551 285V319" stroke-width="4"/>')}
      ${group('chamber','<path d="M667 302H683V293" fill="none" stroke-width="5"/><rect x="627" y="289" width="41" height="26" rx="10" fill="#77c2bc"/><path d="M637 289V315M657 289V315" stroke-width="5"/>')}`;
  }
  function plan(bottom){
    const tyre=(x,y)=>`<g transform="translate(${x-59} ${y})">
      <rect width="118" height="32" rx="8" fill="#3e4b65"/>
      <path d="M6 10H112M6 22H112" stroke="#637492" stroke-width="3"/>
      ${repeat(9,i=>`<path d="M${9+i*12} 3l5 6m-5 20l5-6" stroke="#8292aa"/>`)}</g>`;
    const cab=`<path d="M48 107Q48 78 79 78H251Q269 78 269 96V344Q269 362 251 362H79Q48 362 48 333Z" fill="#c2d8ed"/>
      <path d="M63 125Q63 94 88 94H245V346H88Q63 346 63 316Z" fill="#7797ad" fill-opacity=".32"/>
      <path d="M48 164H57V275H48M102 82V66H128M102 358V374H128" stroke-width="6" fill="none"/>
      <path d="M79 88H209M79 352H209" stroke-width="9"/>`;
    const saddle=group('saddle',`<path d="M569 150H644L697 170L695 196L628 218L695 244L697 270L644 290H569L543 261V179Z" fill="#7289a4"/>
      <path d="M587 169Q556 185 556 220Q556 255 587 271M624 166L682 181M624 274L682 259" fill="none" stroke="#c8d6e8" stroke-width="6"/>
      <circle cx="616" cy="220" r="18" fill="#465d75"/>`);
    return `<g${bottom?' transform="translate(0 440) scale(1 -1)"':''}>
      ${cab}${bottom?`<g opacity=".56" stroke-dasharray="6 5">${saddle}</g>`:''}
      ${[113,334,494,615,764].map(x=>`<rect x="${x}" y="165" width="19" height="110" fill="#abbdd2"/>`).join('')}
      ${group('rail',[160,262].map(y=>`<rect x="57" y="${y}" width="737" height="18" rx="2" fill="#7f96b2"/><path d="M61 ${y+6}H788" stroke="#b9cce9" stroke-width="4"/>`).join(''))}
      <path d="M792 96V344M51 116V326" stroke-width="12"/>
      <path d="M792 103V140M792 300V337" stroke="#cd725e" stroke-width="11"/>
      ${[182,551,701].map((x,i)=>`<path d="M${x} 90V350" stroke-width="25"/><path d="M${x} 90V350" stroke="#879eb4" stroke-width="18"/>
        ${tyre(x,81)}${tyre(x,327)}${i?tyre(x,116)+tyre(x,292):''}`).join('')}
      <path d="M183 128H217V312H183" fill="none" stroke-width="7"/>
      ${group('steering','<path d="M117 280L185 305" stroke-width="7"/><rect x="96" y="266" width="39" height="32" rx="8" fill="#7ab4b0"/><circle cx="115" cy="281" r="8" fill="#a7d7d2"/>')}
      ${group('radiator',`<rect x="77" y="141" width="22" height="158" rx="8" fill="#77c6c4"/>
        ${repeat(16,i=>`<path d="M80 ${151+i*9}h16" stroke="#397e8b"/>`)}
        <path d="M98 168L142 195M98 256H138" stroke="#439c9a" stroke-width="7"/>`)}
      ${group('block',`<rect x="124" y="176" width="101" height="88" rx="10" fill="#e6a24c"/>
        <rect x="132" y="190" width="87" height="60" rx="7" fill="#ffcc74"/>
        ${repeat(6,i=>`<path d="M${142+i*13} 199v42" stroke="#ab7538" stroke-width="5"/>`)}
        <path d="M110 200V240M110 220H122" stroke-width="7"/>`)}
      ${group('clutch','<path d="M225 182H244L264 199V241L244 258H225Z" fill="#d4934f"/><path d="M236 185V255M246 190V250" stroke="#fff1c2" stroke-width="4"/>')}
      ${group('inputshaft',`<path d="M263 190H325L353 208V232L325 250H263Z" fill="#ffcb7a"/>
        ${repeat(5,i=>`<path d="M${274+i*11} 196v48" stroke="#b78548" stroke-width="4"/>`)}`)}
      ${group('tank',`<rect x="337" y="288" width="118" height="64" rx="15" fill="#cddeeb"/>
        <path d="M349 301H445" stroke="#f7fbff" stroke-width="7"/><path d="M359 286V354M432 286V354" stroke-width="7"/>
        <circle cx="379" cy="334" r="10" fill="#60809a"/>`)}
      ${group('prop','<path d="M353 220H526" stroke-width="22"/><path d="M353 220H526" stroke="#ffbd69" stroke-width="15"/><path d="M366 207V233M504 207V233" stroke-width="8"/>')}
      <path d="M575 220H698" stroke-width="19"/><path d="M575 220H698" stroke="#ffbd69" stroke-width="14"/>
      ${[551,701].map((x,i)=>`<g${i?'':' data-tv-piece="diff"'}><circle cx="${x}" cy="220" r="29" fill="#de9b4c"/><circle cx="${x}" cy="220" r="19" fill="#ffcc74"/><path d="M${x} 201v38m-19-19h38" stroke-width="5"/></g>`).join('')}
      ${group('hub','<rect x="681" y="292" width="40" height="33" rx="4" fill="#a6bacf"/><path d="M685 317H716M685 301H716" stroke-width="4"/>')}
      ${group('chamber','<path d="M671 279H697V291" fill="none" stroke-width="6"/><rect x="640" y="266" width="39" height="26" rx="9" fill="#77c2bc"/><path d="M648 266V292M667 266V292" stroke-width="5"/>')}
      ${bottom?'':`<g opacity=".74">${saddle}</g>`}
    </g>`;
  }


  function pin(index,view){
    // Keep the same number on the component, even when the callout changes sides.
    const slot=view==='side'?index:[0,1,2,3,10,4,6,7,8,9,11,5].indexOf(index);
    return [65+(slot%6)*146,(slot<6)!==(view==='bottom')?34:406];
  }
  function drawing(view,selected,print=false){
    const base=view==='side'?side():plan(view==='bottom');
    const lines=parts.map((part,i)=>{
      const [x,y]=pin(i,view),[ax,ay]=view==='side'?part.side:part.plan;
      const endY=view==='bottom'?440-ay:ay;
      const active=selected===part.id;
      const color=active?'#6842d9':'#273d5c';
      const line=`M${x} ${y}L${ax} ${endY}`;
      return `<g pointer-events="none">
        <path d="${line}" stroke="white" stroke-width="${active?10:5}" opacity=".86"/>
        <path d="${line}" stroke="${color}" stroke-width="${active?5:2.5}"/>
        ${active?`<circle cx="${ax}" cy="${endY}" r="25" fill="#6a50e6" fill-opacity=".20" stroke="white" stroke-width="8"/><circle cx="${ax}" cy="${endY}" r="25" fill="none" stroke="${color}" stroke-width="5"/>`:''}
        <circle cx="${ax}" cy="${endY}" r="${active?10:6}" stroke="white" stroke-width="2.5" fill="${color}"/>
        ${print?`<circle cx="${x}" cy="${y}" r="21" fill="${color}"/><text x="${x}" y="${y+8}" fill="white" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" font-weight="700">${i+1}</text>`:''}
      </g>`;
    });
    const top=parts.findIndex(p=>p.id===selected);
    if(top!==-1)lines.push(...lines.splice(top,1));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 440" aria-hidden="true">
      <g stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" stroke="#324562">${base}</g>
      ${lines.join('')}</svg>`;
  }
  function print(){
    return views.map(([key,label,description])=>({
      name:'Вид '+label.toLowerCase(),description,svg:drawing(key,'',true),
      parts:parts.map(({ru,en,job,where},i)=>({number:i+1,name:ru,en,purpose:job,where}))
    }));
  }
  function render(box,api){
    const start=parts.find(p=>p.id===api.detail)||parts[1];
    let view='side',current=start,trial=null;
    function trialPanel(){
      const {tasks,step,answer,hits}=trial;
      const correct=tasks[step],passed=hits===tasks.length;
      const matched=answer===correct;
      return `<aside class="tv-notes panel" aria-live="polite">
        <div class="eyebrow">Задание ${step+1} из ${tasks.length} · верно ${hits}</div>
        <h3 id="tv-task">${correct.task}</h3>
        ${!answer?'<p>Выбери номер на схеме. Ракурс можно менять.</p>':`
          <div id="tv-result" class="tv-feedback ${matched?'tv-hit':''}">
            <b>${matched?'Верно!':'Выбран другой узел.'}</b>
            ${!matched?`<p>Твой ответ — № ${parts.indexOf(answer)+1}, ${answer.ru.toLowerCase()}. ${answer.job}</p>`:''}
            <p><strong>№ ${parts.indexOf(correct)+1} · ${correct.ru}</strong> <span lang="en">${correct.en}</span></p>
            <p>${correct.job}</p>
          </div>
          ${step===tasks.length-1?`<p><b>${passed?'Все три узла найдены. Задание пройдено!':'Итог — '+hits+' из '+tasks.length+'. Для зачёта найди три узла без ошибок.'}</b></p>`:''}
          <button class="btn primary" data-tv-next aria-describedby="tv-result">${step<tasks.length-1?'Дальше':passed?'Ещё три узла':'Попробовать снова'} ${icon('next',17)}</button>`}
        <button class="btn" data-tv-exit>Вернуться к схеме</button>
      </aside>`;
    }
    function partPanel(){
      return `<aside class="tv-notes panel" aria-live="polite">
        <div class="eyebrow">Узел ${parts.indexOf(current)+1} из ${parts.length}</div>
        <h3>${current.ru}</h3><strong lang="en">${current.en}</strong>
        <p>${current.where}</p>
        <p>${current.job}</p>
        <div class="tv-clue"><b>Признак и первый шаг</b><p>${current.clue}</p></div>
        <a class="btn light" href="${esc(api.link(current.id))}">${current.leaf||'Карточка узла'} ${icon('next',16)}</a>
      </aside>`;
    }
    function update(focus,show){
      const reveal=!trial||trial.answer;
      const pick=reveal?current.id:'';
      const art=views.find(v=>v[0]===view);
      const points=parts.map((p,i)=>{
        const [x,y]=pin(i,view);
        return `<button class="tv-pin" data-tv-id="${p.id}" style="left:${x/8.6}%;top:${y/4.4}%" aria-label="Узел ${i+1}${reveal?' '+p.ru:''}" aria-pressed="${pick===p.id}" ${!reveal?'aria-describedby="tv-task"':''} ${trial?.answer?'disabled':''}>${i+1}</button>`;
      }).join('');
      box.innerHTML=`<section class="tv-truck">
        <div class="tv-wrap">
          <div class="panel tv-board">
            <div class="tv-head"><h2>Седельный тягач 6×4</h2>${trial?'':`<button class="btn primary" data-tv-start>${icon('flag',17)} Найти три узла</button>`}</div>
            <div class="tv-tabs" role="group" aria-label="Вид тягача">${views.map(([key,label])=>`<button data-tv-view="${key}" aria-pressed="${view===key}">${label}</button>`).join('')}</div>
            <div class="tv-front"><b>← Перед</b><span>Условный разрез</span><b>Корма →</b></div>
            <div class="tv-art${trial?.answer?' tv-locked':''}">${drawing(view,pick)}${points}</div>
            <p class="tv-caption">${art[2]} Номера узлов сохраняются при смене вида.</p>
            ${trial?'':`<div class="tv-index" role="group" aria-label="Список узлов">${parts.map((p,i)=>`<button data-tv-id="${p.id}" aria-pressed="${pick===p.id}"><b>${i+1}</b>${p.ru}</button>`).join('')}</div>
            <label class="tv-select">Выбрать узел<select>${parts.map((p,i)=>`<option value="${p.id}" ${pick===p.id?'selected':''}>${i+1}. ${p.ru}</option>`).join('')}</select></label>`}
          </div>
          ${trial?trialPanel():partPanel()}
        </div>
        <p class="tv-safe">${icon('guide',18)}<span>Учебная компоновка. Место установки уточняй по схеме своей машины. Вид снизу изучай на экране. Не заходи под машину или поднятую кабину без штатной фиксации и допуска к работе.</span></p>
      </section>`;
      const section=box.querySelector('.tv-truck');
      function choose(id,focusSelector){
        const p=parts.find(part=>part.id===id);
        if(!p||trial?.answer)return;
        if(trial){
          trial.answer=p;
          current=trial.tasks[trial.step];
          if(current===p)trial.hits++;
          if(trial.hits===trial.tasks.length)api.pass();
          update('[data-tv-next]', '.tv-notes');
        }else{
          current=p;
          update(focusSelector);
        }
      }
      section.onclick=e=>{
        const btn=e.target.closest('button');
        if(btn&&btn.disabled)return;
        const piece=e.target.closest('[data-tv-piece]')?.dataset.tvPiece;
        if(piece)return choose(piece,`.tv-pin[data-tv-id="${piece}"]`);
        if(!btn)return;
        const d=btn.dataset;
        if(d.tvView){view=d.tvView;return update(`[data-tv-view="${view}"]`)}
        if(d.tvId)return choose(d.tvId,`${btn.classList.contains('tv-pin')?'.tv-pin':'.tv-index button'}[data-tv-id="${d.tvId}"]`);
        if('tvExit' in d){trial=null;return update('[data-tv-start]', '.tv-board')}
        if('tvNext' in d||'tvStart' in d){
          if(!trial||trial.step===trial.tasks.length-1){
            trial={step:0,tasks:shuffle(parts).slice(0,3),answer:null,hits:0};
          }else{trial.step++;trial.answer=null}
          view=views[trial.step][0];
          update(`[data-tv-view="${view}"]`,'.tv-wrap');
        }
      };
      section.onchange=e=>choose(e.target.value,'.tv-select select');
      if(focus)section.querySelector(focus)?.focus({preventScroll:true});
      if(show)section.querySelector(show).scrollIntoView({block:'nearest'});
    }
    update();
  }
  window.TruckViews={render,print,partIds:parts.map(p=>p.id)};
})();
