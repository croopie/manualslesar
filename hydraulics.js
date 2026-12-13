(() => {
'use strict';
const {esc,get,set,icon}=Lab;
window.calculateHydraulics=({flow,diameter,load,relief},end=false)=>{
 const area=Math.PI*(diameter/1000)**2/4,required=load*1000/area/1e5;
 const capacity=relief*area*100,stalled=required>=relief;
 const speed=stalled||end?0:flow/60/area;
 const pressure=!flow?0:stalled||end?relief:required;
 return {area,required,capacity,stalled,speed,pressure,power:pressure*flow/600,bypass:(stalled||end)?flow:0};
};
window.labExperiments=[
 ['Расход и скорость','Начните с 10 л/мин. Запишите скорость. Измените только расход до 20 л/мин. Что произошло со скоростью?',['Удвоилась','Упала вдвое','Осталась прежней'],0,'За секунду в ту же полость приходит вдвое больше жидкости. При неизменной площади скорость тоже удваивается.',[10,80,25,150],[20,80,25,150]],
 ['Площадь и усилие','Увеличьте диаметр с 50 до 100 мм при той же нагрузке. Как изменится необходимое давление?',['Уменьшится вдвое','Уменьшится в четыре раза','Возрастёт в четыре раза'],1,'Диаметр входит в квадрате. Площадь выросла в четыре раза, поэтому для той же силы нужно вчетверо меньшее давление.',[15,50,12,160],[15,100,12,160]],
 ['Перегрузка','При нагрузке 55 кН и диаметре 50 мм цилиндр стоит. Увеличьте только расход с 10 до 30 л/мин. Что изменится?',['Шток начнёт движение','Предел усилия вырастет втрое','Увеличится поток через клапан'],2,'Давление ограничено. Потока больше, но доступной силы по-прежнему недостаточно. Мощность уходит в нагрев.',[10,50,55,160],[30,50,55,160]],
 ['Ограничение давления','Увеличьте условный предел стенда с 120 до 180 бар. Нагрузка не меняется. Как изменится рабочее давление при движении?',['Вырастет до 180 бар','Останется прежним','Снизится до нуля'],1,'В движении нагрузка уже преодолевается при меньшем давлении. Настройка задаёт верхнюю границу. На машине регулировка требует процедуры изготовителя.',[20,80,22,120],[20,80,22,180]],
 ['Конец хода','Нажмите «Запустить» и дождитесь конца хода 300 мм. Куда в этой модели направляется подача насоса?',['На слив через предохранительный клапан','В неподвижный поршень без выхода','В закрытую линию без роста давления'],0,'В конце хода объём полости больше не растёт. Насос постоянной подачи продолжает работать, и поток отводится через клапан. Показанное состояние нельзя долго поддерживать на реальном оборудовании.',[30,80,22,150],'end']
];
const switchLab=bench=>'<div class="hb-nav"><a class="btn '+(bench?'':'primary')+'" href="#hydraulics">Основы · 5 опытов</a><a class="btn '+(bench?'primary':'')+'" href="#hydraulics/bench">Конструктор гидросхем · 8 опытов</a></div>';
window.renderHydraulics=(root,detail)=>{
 if(detail==='bench')return renderBench(root);
 let motion=false,last=0,pos=0,frame=0,index=0,run=false;
 const parameters=[['flow','Подача насоса','л/мин',0,60,20],['diameter','Диаметр поршня','мм',40,150,80],['load','Сопротивление нагрузки','кН',0,120,25],['relief','Предел давления','бар',40,260,150]];
 root.innerHTML=switchLab(false)+`<div class="hydro-grid"><section class="panel hyd-view"><div class="row-flex"><span class="eyebrow">Учебный стенд</span><span id="hyd-state"></span></div>
 <svg viewBox="0 0 580 340" class="hyd-diagram" role="img" aria-label="Насос берёт масло из бака. В напорной линии стоит клапан ограничения давления. Поток сдвигает поршень вправо.">
 <path d="M52 251v47h165v-47" fill="#e0ecff" stroke="#3f5674" stroke-width="4"/><path d="M55 265h158" stroke="#7299c5" stroke-width="4"/><text x="111" y="322">Бак</text>
 <path d="M96 278V183" stroke="#336d9e" stroke-width="9"/><path id="hyd-feed" d="M96 151V91H234" stroke="#df8243" stroke-width="9" fill="none"/>
 <path id="hyd-return" d="M180 91V275" stroke="#bec9d5" stroke-width="8" fill="none"/>
 <circle cx="96" cy="165" r="32" fill="#f3f5fd" stroke="#32435b" stroke-width="4"/><path d="M84 158h24l-12-21Z" fill="#32435b"/><circle cx="96" cy="175" r="6" fill="#6851ce"/>
 <text x="13" y="221">Насос</text>
 <rect x="157" y="148" width="46" height="45" rx="4" fill="#fff" stroke="#30435b" stroke-width="4"/>
 <path d="M180 157v26m-7-8 7 8 7-8M205 170h6l4-8 6 16 6-16 6 16 5-8h7" stroke="#30435b" stroke-width="3" fill="none"/>
 <text x="250" y="172">Клапан</text><text x="250" y="191">ограничения давления</text>
 <rect x="230" y="50" width="241" height="83" rx="4" fill="#e4e8f1" stroke="#344560" stroke-width="5"/>
 <rect id="hyd-oil" x="233" y="53" width="13" height="77" fill="#f9b75e"/>
 <g id="hyd-piston"><rect x="244" y="51" width="16" height="81" rx="3" fill="#413c5a"/><rect x="260" y="80" width="231" height="23" fill="#aab7c9" stroke="#344560" stroke-width="3"/><rect x="487" y="70" width="15" height="43" rx="5" fill="#6551ba"/></g>
 <path d="M495 30H356l12-8m-12 8 12 8" fill="none" stroke="#54489d" stroke-width="3"/>
 <text x="271" y="33">Нагрузка</text><text x="297" y="238" id="hyd-travel"></text>
 <path d="M298 261h216" stroke="#dddcec" stroke-width="8" stroke-linecap="round"/><path id="hyd-travel-bar" d="M298 261h1" stroke="#6751cf" stroke-width="8" stroke-linecap="round"/>
 </svg><div class="flow-btns"><button class="btn primary" id="hyd-run">Запустить</button><button class="btn" id="hyd-reset">Вернуть поршень</button></div><p class="fine muted" style="margin-top:12px">На паузе показан расчёт для работающего насоса. Возврат поршня начинает новый опыт.</p></section>
 <section class="panel hyd-options"><h3>Условия опыта</h3>${parameters.map(([id,title,unit,min,max,value])=>`<label for="h-${id}">${title}<output id="out-${id}"></output></label><input aria-label="${title}" id="h-${id}" type="range" min="${min}" max="${max}" value="${value}">`).join('')}</section></div>
 <section class="hyd-results" id="hyd-results"></section>
 <section class="panel" id="hyd-experiments"></section>
 <details class="panel" style="margin-top:18px"><summary>Почему так получается и что упрощено</summary><div class="reading"><h3>Площадь и скорость</h3><p>Диаметр из миллиметров делим на 1000. Площадь круга A = π × D² / 4, в м². Один литр в минуту равен 1 / 60 000 м³/с. Скорость v = Q / A. Чем больше полость, тем больше масла требуется на миллиметр хода.</p><h3>Давление и сила</h3><p>Сила в ньютонах, делённая на площадь в м², даёт давление в паскалях. 1 бар = 100 000 Па. При 100 бар и площади 0,005 м² идеальное усилие равно 50 000 Н, или 50 кН.</p><h3>Границы применимости</h3><p>Одностороннее выдвижение без инерции, трения, утечек, потерь в трубах и сжимаемости. Считаем, что для начала движения требуется запас силы. При нулевой подаче в модели давление на выходе насоса принято нулевым. В реальной системе после остановки может сохраняться опасное давление. Мощность потока в кВт равна произведению давления в барах и расхода в л/мин, делённому на 600. Стенд не задаёт настроек машины.</p></div></details>`;
 const $=s=>root.querySelector(s),vals=()=>Object.fromEntries(parameters.map(([id])=>[id,+$('#h-'+id).value]));
 const fmt=(n,p=1)=>n.toLocaleString('ru-RU',{maximumFractionDigits:p});
 function paint(){
 const v=vals(),c=calculateHydraulics(v,pos>=300),st=pos>=300?'Конец хода':!v.flow?'Подачи нет':c.stalled?'Не хватает силы':motion?'Выдвижение':'Пауза';
 $('#hyd-state').textContent=st;$('#hyd-run').textContent=motion?'Пауза':'Запустить';$('#hyd-run').disabled=!v.flow||c.stalled||pos>=300;
 for(const [id,,unit] of parameters)$('#out-'+id).textContent=v[id]+' '+unit;
 $('#hyd-feed').setAttribute('stroke',v.flow?'#df8243':'#bec9d5');$('#hyd-return').setAttribute('stroke',c.bypass?'#e18b43':'#bec9d5');
 $('#hyd-results').innerHTML=[['Давление',fmt(c.pressure)+' бар'],['Скорость',fmt(c.speed)+' мм/с'],['Предел усилия',fmt(c.capacity)+' кН'],['Мощность потока',fmt(c.power,2)+' кВт'],['Через клапан',fmt(c.bypass)+' л/мин']].map(([k,n])=>'<div class="panel"><span>'+k+'</span><strong>'+n+'</strong></div>').join('')+'<p class="muted">Для движения нужно '+fmt(c.required)+' бар. '+(c.stalled?'Предел достигнут, запаса силы нет.':pos>=300?'Поршень упёрся в ограничитель.':!v.flow?'Увеличьте подачу для движения.':'Идеальная площадь поршня '+fmt(c.area*10000,2)+' см².')+'</p>';travel()
 }
 function travel(){
 const offset=pos*0.65;$('#hyd-piston').setAttribute('transform','translate('+offset+' 0)');$('#hyd-oil').setAttribute('width',13+offset);$('#hyd-travel').textContent='Ход '+Math.round(pos)+' / 300 мм';$('#hyd-travel-bar').setAttribute('d','M298 261h'+(pos*.72));root.querySelector('.hyd-diagram').setAttribute('viewBox','0 0 710 340')
 }
 function tick(t){if(!motion)return;const delta=Math.min((t-last)/1000,.1);last=t;pos=Math.min(300,pos+calculateHydraulics(vals()).speed*delta);travel();if(pos>=300){motion=false;paint();qualify();return}frame=requestAnimationFrame(tick)}
 const pause=()=>{motion=false;cancelAnimationFrame(frame)};
 window.stopLabMotion=pause;
 $('#hyd-run').onclick=()=>{if(motion)pause();else{motion=true;last=performance.now();frame=requestAnimationFrame(tick)}paint()};
 $('#hyd-reset').onclick=()=>{pause();pos=0;paint();qualify()};
 for(const [id] of parameters)$('#h-'+id).oninput=()=>{pause();paint();qualify()};
 let reached=false;
 function qualify(){if(!run)return;const exp=labExperiments[index],goal=exp[6];reached=goal==='end'?pos>=300&&parameters.every(([id],i)=>vals()[id]===exp[5][i]):pos<300&&parameters.every(([id],i)=>vals()[id]===goal[i]);const box=$('#hyd-choice');if(box)box.hidden=!reached}
 function experiments(){
 const exp=labExperiments[index],done=get('hydraulics',[]);
 $('#hyd-experiments').innerHTML='<div class="tabs">'+labExperiments.map((x,i)=>'<button class="'+(i===index?'active':'')+'" data-exp="'+i+'">'+(done.includes(i)?'✓ ':'')+(i+1)+'. '+esc(x[0])+'</button>').join('')+'</div><h3>'+esc(exp[0])+'</h3><p style="margin:10px 0">'+esc(exp[1])+'</p><button class="btn light" id="hyd-prepare">Задать исходные условия</button><p id="hyd-note" class="fine muted" style="margin-top:10px">Измените указанный параметр на стенде. После опыта откроются ответы.</p><div class="flow-btns" id="hyd-choice" hidden>'+Lab.shuffle(exp[2].map((s,i)=>'<button class="btn" data-a="'+i+'">'+esc(s)+'</button>')).join('')+'</div><div id="hyd-fb" role="status"></div>';
 root.querySelectorAll('[data-exp]').forEach(b=>b.onclick=()=>{index=+b.dataset.exp;run=false;experiments()});
 $('#hyd-prepare').onclick=()=>{pause();pos=0;run=true;reached=false;$('#hyd-fb').replaceChildren();parameters.forEach(([id],i)=>$('#h-'+id).value=exp[5][i]);paint();qualify();$('#hyd-note').textContent='Исходные условия выставлены. '+exp[1];root.querySelector('.hydro-grid').scrollIntoView({block:'start'})};
 root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(!run||!reached)return;const ok=+b.dataset.a===exp[3];const completed=get('hydraulics',[]);if(ok&&!completed.includes(index))set('hydraulics',[...completed,index]);$('#hyd-fb').innerHTML='<div class="learn-box '+(ok?'good':'retry')+'" style="margin-top:14px"><strong>'+(ok?'Опыт засчитан':'Сверьте наблюдение')+'</strong><p>'+esc(exp[4])+'</p></div>';if(!ok&&window.Memo){const btn=document.createElement('button');btn.className='btn';btn.textContent='В карточки';btn.onclick=()=>window.Memo.open({question:exp[1],answer:exp[2][exp[3]]+'. '+exp[4],context:'Гидравлика',source:'#hydraulics'});$('#hyd-fb .learn-box').append(btn)}if(ok)root.querySelector('[data-exp="'+index+'"]').textContent='✓ '+(index+1)+'. '+exp[0];run=false;reached=false;$('#hyd-choice').hidden=true;$('#hyd-prepare').textContent='Повторить опыт';$('#hyd-note').textContent=ok?'Выберите следующий опыт или повторите этот.':'Сверьте объяснение и повторите опыт с исходными условиями.'})
 }
 experiments();paint()
};

// Steady flow, pressures in bar relative to tank. The resisting load cannot backdrive the piston.
const base={flow:24,load:20,rod:40,mode:1,orifice:0,leak:0};
const controls=[
 ['mode','Распределитель',[[1,'Выдвижение · P → A'],[0,'Нейтраль · P → T'],[-1,'Втягивание · P → B']]],
 ['rod','Цилиндр · поршень и шток',[[40,'80 / 40 мм'],[56,'80 / 56 мм']]],
 ['flow','Подача насоса, л/мин',[10,15,20,24,30,36,40]],
 ['load','Сопротивление движению, кН',[5,10,15,20,24,30,35,40,50,60,80]],
 ['orifice','Вставка перед распределителем',[[0,'Прямая трубка'],[20,'Дроссель · 20 бар¹'],[100,'Узкий дроссель · 100 бар¹']]],
 ['leak','Уплотнение поршня',[[0,'Исправное'],[6,'Переток · 6 л/мин²'],[12,'Переток · 12 л/мин²'],[25,'Переток · 25 л/мин²']]]
];
const fmt=(n,p=2)=>n.toLocaleString('ru-RU',{maximumFractionDigits:p});
window.calculateBench=({flow,load,rod,mode,orifice,leak})=>{
 const cap=150,full=Math.PI*80**2/400,ring=full-Math.PI*rod**2/400;
 const area=mode>0?full:mode<0?ring:0,returnArea=mode>0?ring:full;
 const required=area?load*100/area:0;
 const k=orifice/400, c=mode===0?0:leak/100;
 // With a stationary piston Q_feed = Q_leak = c*p. Pressure is limited
 // by the upstream relief and by the finite pump flow through the leak.
 const staticP=Math.min(c?flow/c:cap,2*cap/(1+Math.sqrt(1+4*k*c*c*cap)));
 const stalled=!!mode&&required>=staticP;
 const pressure=stalled?staticP:required;
 const transfer=c*pressure;
 const feed=stalled?transfer:Math.min(flow,k?Math.sqrt(Math.max(0,cap-pressure)/k):flow);
 const usefulFlow=mode&&!stalled?Math.max(0,feed-transfer):0;
 const drop=k*feed**2, pump=pressure+drop, bypass=Math.max(0,flow-feed);
 const speed=area?usefulFlow*1000/(6*area):0;
 const outlet=mode?usefulFlow*returnArea/area+transfer:feed;
 const input=pump*flow/600, useful=load*speed/1000;
 const valveLoss=pump*bypass/600, leakLoss=pressure*transfer/600, throttleLoss=feed*drop/600;
 return {area,required,stalled,pressure,pump,staticP,feed,drop,transfer,bypass,speed,outlet,
   usefulFlow,input,useful,valveLoss,leakLoss,throttleLoss,heat:valveLoss+leakLoss+throttleLoss};
};
const calc=window.calculateBench;
const tasks=window.benchExperiments=[
 {id:'reverse',title:'Обратный ход',start:{},goal:{mode:-1},vary:'flow',values:[24,30,36],
  task:'Переключите распределитель на втягивание. На сколько мм/с выросла скорость относительно исходной?',
  unit:'мм/с',value:(a,b)=>b.speed-a.speed,work:(a,b)=>fmt(b.speed)+' − '+fmt(a.speed),
  why:'На стороне штока часть площади занята металлом. При той же подаче меньшая полость заполняется быстрее. Нужное для той же нагрузки давление тоже растёт.'},
 {id:'rod',title:'Толстый шток',start:{mode:-1},goal:{rod:56},vary:'load',values:[15,20,24],
  task:'При втягивании замените цилиндр на 80 / 56. На сколько бар повысилось давление в рабочей полости?',
  unit:'бар',value:(a,b)=>b.pressure-a.pressure,work:(a,b)=>fmt(b.pressure)+' − '+fmt(a.pressure),
  why:'Поршень тот же, но кольцевая площадь уменьшилась. Для прежнего усилия нужно большее давление. При выдвижении такая замена не изменила бы площадь подачи.'},
 {id:'leak',title:'Изношенная манжета',start:{},goal:{leak:12},vary:'load',values:[20,30,40],
  task:'Установите уплотнение с перетоком 12 л/мин при 100 бар. Какая часть подачи в л/мин останется на перемещение поршня при фактическом давлении?',
  unit:'л/мин',value:(a,b)=>b.usefulFlow,work:(a,b)=>fmt(b.feed)+' − '+fmt(b.transfer),
  why:'Из потока за дросселем вычитаем фактический переток через уплотнение. Даже при сухом корпусе масло может уходить в соседнюю полость.'},
 {id:'drop',title:'Потеря давления',start:{},goal:{orifice:20},vary:'flow',values:[15,24,36],
  task:'Вместо прямой трубки поставьте дроссель с меткой 20 бар. Сколько бар теряется от насоса до рабочей полости прямо сейчас?',
  unit:'бар',value:(a,b)=>b.drop,work:(a,b)=>fmt(b.pump)+' − '+fmt(b.pressure),
  why:'Вычтите давление в полости из давления насоса. Метка 20 бар дана для 20 л/мин. Пока клапан закрыт, скорость прежняя, а часть мощности теряется в дросселе.'},
 {id:'relief',title:'Открытие клапана',start:{},goal:{orifice:100},vary:'flow',values:[24,30,36],
  task:'Установите узкий дроссель с меткой 100 бар. Сколько л/мин уходит через предохранительный клапан? Найдите разницу между подачей и расходом за вставкой.',
  unit:'л/мин',value:(a,b)=>b.bypass,work:(a,b,s)=>s.flow+' − '+fmt(b.feed),
  why:'При 150 бар открывается ограничительный клапан. Напор делят дроссель и нагрузка. Через узкую вставку проходит только часть подачи.'},
 {id:'heat',title:'Остановка под нагрузкой',start:{},goal:{load:80},vary:'flow',values:[10,20,30],
  task:'Задайте сопротивление 80 кН. Сколько кВт превращается в тепло? Умножьте давление насоса в барах на подачу в л/мин и разделите на 600.',
  unit:'кВт',value:(a,b)=>b.heat,work:(a,b,s)=>fmt(b.pump)+' × '+s.flow+' / 600',
  why:'При 150 бар на поршне 80 мм доступно около 75,4 кН. Поршень остановлен. Подача идёт через клапан, вся гидравлическая мощность переходит в тепло. В реальности такой режим опасен.'},
 {id:'short',title:'Переток при остановке',start:{load:60},goal:{leak:25},vary:'flow',values:[10,15,20],
  task:'Выберите уплотнение с перетоком 25 л/мин при 100 бар. На сколько бар давление в полости ниже необходимого для движения?',
  unit:'бар',value:(a,b)=>b.required-b.pressure,work:(a,b)=>fmt(b.required)+' − '+fmt(b.pressure),
  why:'Вся подача уже уходит через манжету. Давление не достигает нужного значения, хотя предохранительный клапан закрыт. Неподвижный шток не означает отсутствия потока.'},
 {id:'balance',title:'Баланс мощности',start:{mode:-1},goal:{orifice:20,leak:6},vary:'flow',values:[20,24,30],
  task:'На обратном ходе установите дроссель 20 бар и уплотнение с перетоком 6 л/мин при 100 бар. Сколько кВт теряет схема? Вычтите мощность на штоке из мощности насоса.',
  unit:'кВт',value:(a,b)=>b.heat,work:(a,b)=>fmt(b.input)+' − '+fmt(b.useful),
  why:'Дроссель отнимает часть перепада давления, манжета пропускает масло мимо поршня. Потери обеих ветвей суммируются.'}
];
const describe=s=>controls.map(([key,label,options])=>{
 const pair=options.find(x=>Array.isArray(x)&&x[0]===s[key]);
 return pair?pair[1].replace(/[¹²]/g,''):s[key]+(key==='flow'?' л/мин':' кН');
}).join(' · ');
window.benchPrint=tasks.map(t=>{
 const config={...base,...t.start,[t.vary]:t.values[0]},a=calc(config),b=calc({...config,...t.goal});
 const row=r=>[r.pump,r.pressure,r.required,r.feed,r.transfer,r.speed,r.input,r.useful].map(n=>fmt(n)).join(' / ');
 return {title:t.title,task:describe(config)+'. '+t.task,answer:t.work(a,b,config)+' ≈ '+fmt(t.value(a,b),1)+' '+t.unit,why:t.why,before:row(a),after:row(b)};
});
window.validBench=d=>!!d&&!Array.isArray(d)&&Array.isArray(d.passed)&&
 d.passed.length===new Set(d.passed).size&&d.passed.every(id=>tasks.some(t=>t.id===id))&&
 Number.isSafeInteger(d.attempts)&&d.attempts>=d.passed.length;


// A sectional teaching drawing. The selected position is shown inside the valve.
function circuit(s,m){
 const out=s.mode===1,neutral=!s.mode,feed='#bc570a',tank='#196893',idle='#8998ac',ink='#32435b';
 const supply=neutral?tank:feed, left=neutral?idle:out?feed:tank,right=neutral?idle:out?tank:feed;
 const label=(x,y,text,color=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'">'+text+'</text>';
 const line=(path,color,moving)=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="7"/>'+
   (moving?'<path class="hb-flow" d="'+path+'" fill="none" stroke="#fff9" stroke-width="3" stroke-dasharray="6 12"/>':'');
 const active=m.feed>.0001,returning=m.outlet>.0001;
 const valve=neutral?line('M212 205V180H305V205',tank,active)+line('M212 143V159m-13 0h26M305 143V159m-13 0h26',ink,false):
   out?line('M212 205V143',feed,active)+line('M305 143V205',tank,returning):
   line('M212 143L305 205',tank,returning)+'<path d="M212 205L305 143" stroke="#fff" stroke-width="13"/>'+line('M212 205L305 143',feed,active);
 const pistonColor=neutral?'#dfe5ef':out?'#ffc486':'#a9d8f0';
 const shaftColor=neutral?'#dfe5ef':out?'#a9d8f0':'#ffc486';
 const rodHeight=s.rod*.8;
 const restriction=s.orifice?'<g fill="#fff" stroke="#32435b" stroke-width="3"><path d="M160 250q20 18 0 36M190 250q-20 18 0 36"/></g>':'';
 return `<svg class="hb-schematic" viewBox="0 0 700 365" role="img" aria-label="Разрез цилиндра. A ведёт к поршню слева, B к штоку справа. Подача насоса проходит через вставку и распределитель. Отдельная ветвь ведёт в бак через предохранительный клапан.">
 <rect x="10" y="319" width="331" height="25" fill="#cee8fb"/><path d="M10 308V344H341V308" fill="none" stroke="${ink}" stroke-width="4"/>
 ${line('M47 333V268',tank,true)}
 ${line('M47 268H117',s.orifice||s.mode?feed:tank,true)}
 ${line('M117 268H212V205',s.orifice||s.mode?feed:tank,active)}
 ${line('M117 268V333',m.bypass>0?feed:idle,m.bypass>0)}
 ${line('M305 205V333',tank,returning)}
 ${line(out?'M212 143V122H142V102':'M142 102V122H212V143',left,!neutral&&(out?active:returning))}
 ${line(out?'M426 102V122H305V143':'M305 143V122H426V102',right,!neutral&&(out?returning:active))}
 <circle cx="47" cy="268" r="25" stroke="${ink}" stroke-width="4" fill="white"/><path d="M37 267L47 249L57 267Z" fill="${ink}"/>
 <circle cx="117" cy="268" r="6" fill="${ink}"/>
 <rect x="99" y="278" width="36" height="35" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M117 284v21l-7-8m7 8l7-8M135 296h4l4-6 5 12 5-12 5 12 5-6h5" fill="none" stroke="${ink}" stroke-width="3"/>
 ${restriction}
 <rect x="180" y="143" height="62" width="157" rx="5" fill="white" stroke="${ink}" stroke-width="3"/>
 ${valve}
 ${label(184,138,'A')}${label(318,138,'B')}${label(184,226,'P')}${label(318,226,'T')}
 ${label(14,224,'Насос')}${label(77,249,'150 бар')}${label(169,338,'Бак')}${label(225,265,s.orifice?'Дроссель':'Трубка')}
 <rect x="116" y="33" width="336" height="70" rx="3" fill="${shaftColor}" stroke="${ink}" stroke-width="5"/>
 <rect id="hb-oil" x="119" y="36" width="149" height="64" fill="${pistonColor}"/>
 <g id="hb-piston">
 <rect x="268" y="35" width="22" height="66" rx="3" fill="${ink}"/>
 <rect x="290" y="${68-rodHeight/2}" width="288" height="${rodHeight}" rx="1" fill="#c1c9d4" stroke="${ink}" stroke-width="3"/>
 <circle cx="578" cy="68" r="20" fill="#e6ebf4" stroke="${ink}" stroke-width="4"/><circle cx="578" cy="68" r="8" fill="#70859e"/>
 ${m.transfer>0?line(out?'M245 42H315':'M315 42H245','#b22763',true):''}
 </g>
 ${label(119,22,'Поршневая полость')}${label(338,22,'Штоковая полость')}
 <rect x="368" y="150" width="313" height="196" rx="15" fill="#fff" stroke="#d9e1ee"/>
 ${label(387,182,'Насос  '+fmt(m.pump)+' бар',m.pump?feed:tank)}
 ${label(387,218,'В цилиндре  '+fmt(m.pressure)+' бар',supply)}
 ${label(387,254,'Сброс  '+fmt(m.bypass)+' л/мин')}
 ${label(387,290,'Переток  '+fmt(m.transfer)+' л/мин',m.transfer?'#b22763':ink)}
 ${label(387,326,'Скорость  '+fmt(m.speed)+' мм/с')}
 </svg>`;
}
const controlsHTML=controls.map(([key,title,options])=>'<label>'+title+'<select id="hb-'+key+'" data-circuit="'+key+'">'+options.map(x=>{
 const [n,label]=Array.isArray(x)?x:[x,x];
 return '<option value="'+n+'">'+label+'</option>';
}).join('')+'</select></label>').join('');
const tableRows=[
 ['area','Рабочая площадь, см²'],['required','Нужно для хода, бар'],['pump','Давление насоса, бар'],['pressure','Рабочая полость, бар'],
 ['feed','За вставкой, л/мин'],['transfer','Через манжету, л/мин'],['outlet','На сливе T, л/мин'],
 ['speed','Скорость, мм/с'],['input','Мощность насоса, кВт'],['useful','Мощность на штоке, кВт']
];
function comparison(ref,s,m){
 const a=calc(ref);
 return '<table><thead><tr><th>Что измеряем</th><th>Было</th><th>Стало</th></tr></thead><tbody>'+
 tableRows.map(([key,title])=>'<tr><th scope="row">'+title+'</th><td>'+fmt(a[key])+'</td><td class="'+(Math.abs(a[key]-m[key])>.005?'hb-diff':'')+'">'+fmt(m[key])+'</td></tr>').join('')+
 '</tbody></table><p class="muted fine">Было · '+describe(ref)+'</p><p class="muted fine">Стало · '+describe(s)+'</p>';
}
function energy(m){
 const segments=[['Работа на штоке',m.useful,'#24836b'],['Дроссель',m.throttleLoss,'#be630f'],['Переток',m.leakLoss,'#af3061'],['Сброс',m.valveLoss,'#7251c4']];
 return '<div class="hb-energy">'+segments.map(([,x,color])=>'<span style="background:'+color+';width:'+(m.input?100*x/m.input:0)+'%"></span>').join('')+'</div>'+
   segments.map(([label,x,color])=>'<p><i style="background:'+color+'"></i>'+label+'<b>'+fmt(x)+' кВт</b></p>').join('')+
   '<hr><p>Всего в тепло<b>'+fmt(m.heat)+' кВт</b></p>';
}

const theory=`<details class="panel hb-info"><summary>Разобрать расчёт по шагам</summary>
 <ol><li><b>Путь масла.</b> P — подача, T — бак. На выдвижении P → A, B → T. На втягивании P → B, A → T. В нейтрали P → T, обе полости закрыты. Рабочая площадь в таблице в этом режиме принята равной нулю.</li>
 <li><b>Площадь.</b> У поршня диаметром 8 см радиус 4 см. Полный круг равен 3,14 × 4 × 4 ≈ 50,3 см². При втягивании вычтите площадь штока. Для штока 4 см останется примерно 37,7 см².</li>
 <li><b>Усилие.</b> Давление для движения в барах равно нагрузке в кН × 100 / площадь в см². При 20 кН и 50,3 см² требуется около 39,8 бар. Если нет запаса давления, шток стоит.</li>
 <li><b>Подача.</b> Из подачи насоса вычтите сброс через предохранительный клапан и переток через манжету. Получится расход на перемещение поршня. 1 л/мин равен 1000 см³ за 60 секунд. Для скорости в мм/с делим расход в см³/с на площадь в см² и умножаем на 10.</li>
 <li><b>Слив.</b> На втягивании большая полость освобождается, а меньшая заполняется. Расход через T может превосходить подачу насоса. Отдельный сброс клапана в T не входит.</li>
 <li><b>Мощность.</b> В кВт гидравлическая мощность равна давлению в барах × расход в л/мин / 600. Мощность на штоке равна нагрузке в кН × скорости в мм/с / 1000. Из первой вычтите вторую, чтобы найти потери.</li></ol>
 <h3>Упрощения конструктора</h3><p>Квазистационарная модель без инерции, вязкого трения в цилиндре и сжимаемости. Тормозная нагрузка действует против движения в обе стороны и не может сама сдвинуть шток. Давление на сливе нулевое по манометру. Старт каждой сборки происходит без остаточного давления. В нейтрали оно в полостях не моделируется. Насос идеальный, с постоянной подачей. Предохранительный клапан держит максимум 150 бар.</p>
 <p>Перепад на вставке в барах равен её метке × (расход через неё / 20)². Переток через поршень в л/мин равен метке уплотнения × перепад на поршне / 100. Даже при остановке переток способен ограничить давление ниже 150 бар. На схеме показано только выбранное положение золотника. Цвет линий поясняет их назначение, штрихи указывают движение масла.</p>
 <p>Режимы и размеры условны. Давление может оставаться опасным даже после остановки реальной машины. Не воспроизводите эксперименты на технике. Для работ требуются документация изготовителя и допуск.</p>
 <div class="flow-btns"><a href="#course/hyd01" class="btn light">Как читать распределитель</a><a href="#math" class="btn">Потренироваться считать</a></div>
 </details>`;
function renderBench(root){
 const $=selector=>root.querySelector(selector);
 const data=get('bench',{passed:[],attempts:0});
 let s={...base},ref={...base},task=null,frame=0,elapsed=0,last=0,result=null;
 root.innerHTML=switchLab(true)+`<div class="hb">
   <section class="panel hb-task">
    <div class="hb-row"><h2>Соберите схему и сравните показания</h2><span class="eyebrow" id="hb-count"></span></div>
    <label for="hb-lab">Выберите опыт</label><select id="hb-lab"></select>
    <p id="hb-order"></p>
   </section>
   <div class="hb-grid">
    <section class="panel hb-live">
     <div class="hb-row"><b id="hb-state"></b><span id="hb-speed"></span></div>
     <div id="hb-drawing" tabindex="0" aria-label="Схема гидростенда с горизонтальной прокруткой"></div>
     <p class="hb-legend"><span>Подача</span><span>Слив</span><span>Переток</span></p>
     <div class="flow-btns"><button class="btn primary" id="hb-run">Показать ход 200 мм</button><span id="hb-travel"></span></div>
     <p id="hb-reading"></p>
     <div class="flow-btns" id="hb-compare"><button id="hb-pin" class="btn">Запомнить «Было»</button><button id="hb-clean" class="btn light">Сравнить с целой манжетой</button></div>
    </section>
    <section class="panel hb-config"><h3>Узлы и нагрузка</h3>${controlsHTML}
     <p class="muted">¹ Перепад при 20 л/мин.<br>² Переток при 100 бар.</p>
     <button class="text-link" id="hb-reset">Вернуть исходные условия</button>
    </section>
   </div>
   <div class="hb-grid hb-results">
    <section class="panel"><h3>Измерения</h3><div id="hb-table"></div></section>
    <section class="panel"><h3>Куда уходит мощность</h3><div id="hb-power"></div><div id="hb-answer"></div></section>
   </div>${theory}
 </div>`;
 function updateMenu(){
  $('#hb-lab').innerHTML='<option value="">Свободная сборка</option>'+tasks.map((t,i)=>'<option value="'+t.id+'">'+(data.passed.includes(t.id)?'✓ ':'')+(i+1)+'. '+t.title+'</option>').join('');
  $('#hb-lab').value=task?.id||'';
  $('#hb-count').textContent='Зачтено '+data.passed.length+' / '+tasks.length;
 }
 function pause(){cancelAnimationFrame(frame);frame=0}
 window.stopLabMotion=pause;
 function travel(mm){
   const offset=s.mode*(mm-100);
   $('#hb-piston').setAttribute('transform','translate('+offset+' 0)');
   $('#hb-oil').setAttribute('width',149+offset);
   $('#hb-travel').textContent=fmt(mm,0)+' / 200 мм';
 }
 function play(t){
   elapsed+=Math.min(100,t-last)/1000;last=t;
   const mm=Math.min(200,elapsed*calc(s).speed);
   travel(mm);
   if(mm>=200){pause();$('#hb-run').textContent='Показать снова';elapsed=0}
   else frame=requestAnimationFrame(play);
 }
 $('#hb-run').onclick=()=>{
  if(frame){pause();$('#hb-run').textContent='Продолжить ход';return}
  last=performance.now();frame=requestAnimationFrame(play);$('#hb-run').textContent='Пауза';
 };
 function prompt(){
   const box=$('#hb-answer');
   if(!task){box.innerHTML='<p class="muted fine">В свободной сборке зафиксируйте исходный режим и меняйте по одному параметру. Чтобы решить задачу, выберите опыт наверху.</p>';return}
   const goal={...ref,...task.goal};
   const ready=controls.every(([key])=>s[key]===goal[key]);
   if(result){
    box.innerHTML='<div class="learn-box '+(result.ok?'good':'retry')+'" role="status"><b>'+(result.ok?'Опыт засчитан':'Разбор попытки')+'</b><p>'+result.answer+'</p><p>'+task.why+'</p></div>'+
     '<div class="flow-btns"><button class="btn light" id="hb-retry">Другие числа</button>'+(window.Memo?'<button class="btn" id="hb-memo">В карточки</button>':'')+
     (result.ok?'<button class="btn primary" id="hb-next">Следующий опыт</button>':'')+'</div>';
    $('#hb-retry').onclick=()=>start(task,true);
    if($('#hb-memo'))$('#hb-memo').onclick=()=>window.Memo.open({question:describe(ref)+'. '+task.task,answer:result.solution+' '+task.why,context:'Гидравлика',source:'#hydraulics/bench'});
    if($('#hb-next'))$('#hb-next').onclick=()=>start(tasks[(tasks.indexOf(task)+1)%tasks.length]);
    return;
   }
   box.innerHTML='<p><strong>'+task.task+'</strong></p>'+(ready?
    '<form><label for="hb-number">Ответ в '+task.unit+' · до десятых</label><input required id="hb-number" inputmode="decimal" type="text" autocomplete="off"><button class="btn primary">Проверить расчёт</button></form><p class="fine" role="status" id="hb-error"></p>':
    '<p class="muted">Соберите указанный режим. Остальные условия оставьте исходными.</p>');
   if(ready)$('form').onsubmit=e=>{
    e.preventDefault();
    const raw=$('#hb-number').value.trim().replace(',','.');
    if(!/^\d+(\.\d+)?$/.test(raw)||!Number.isFinite(+raw)){$('#hb-error').textContent='Запишите число без единиц. Для дробей подойдёт точка или запятая.';return}
    const a=calc(ref),b=calc(s),value=task.value(a,b),ok=Math.abs(+raw-value)<=.065;
    data.attempts++;
    if(ok&&!data.passed.includes(task.id))data.passed.push(task.id);
    set('bench',data);
    const solution='Расчёт по показаниям — '+task.work(a,b,s)+' ≈ '+fmt(value,1)+' '+task.unit+'.';
    result={ok,solution,answer:'Ваш ответ — '+fmt(+raw)+' '+task.unit+'. '+solution};
    updateMenu();prompt();
   };
 }
 function paint(){
  pause();elapsed=0;
  const m=calc(s);
  const state=!s.mode?'Нейтраль':m.stalled?'Шток стоит':s.mode>0?'Выдвижение':'Втягивание';
  $('#hb-state').textContent=state;
  $('#hb-speed').textContent=fmt(m.speed)+' мм/с';
  $('#hb-drawing').innerHTML=circuit(s,m);
  $('#hb-run').disabled=m.speed<=0;
  $('#hb-run').textContent='Показать ход 200 мм';
  $('#hb-travel').textContent='';
  if(m.speed>0)travel(0);
  $('#hb-reading').textContent=!s.mode?'В нейтрали насос подаёт масло через P в T. Оба выхода к цилиндру перекрыты. Давление на насосе может расти из-за дросселя.':
   m.stalled?'Для хода нужно '+fmt(m.required)+' бар. В полости '+fmt(m.pressure)+' бар. '+(m.transfer>0?'Часть масла или вся подача уходит через уплотнение.':'Подача сбрасывается в бак.') :
   (s.mode>0?'P → A, B → T. Масло заполняет полость без штока.':'P → B, A → T. Подача направлена в кольцевую полость со штоком.')+' Время на 200 мм — '+fmt(200/m.speed)+' с. Показания относятся к участку хода до упора.';
  $('#hb-compare').hidden=!!task;
  $('#hb-order').textContent=task?task.task:'Выберите цилиндр и направление. Добавьте дроссель или смоделируйте износ манжеты. Сравните скорость, давление и потери при одной нагрузке.';
  $('#hb-table').innerHTML=comparison(ref,s,m);
  $('#hb-power').innerHTML=energy(m);
  for(const [key] of controls)$('#hb-'+key).value=s[key];
  prompt();
 }
 function start(next,repeat=false){
  ref={...base,...next?.start,...(repeat?{[next.vary]:next.values[(next.values.indexOf(ref[next.vary])+1)%next.values.length]}:{})};
  if(next&&!repeat)ref[next.vary]=Lab.shuffle(next.values)[0];
  task=next;s={...ref};result=null;updateMenu();paint();
  if(next)$('#hb-order').scrollIntoView({block:'nearest'});
 }
 for(const el of root.querySelectorAll('[data-circuit]'))el.onchange=()=>{
  s[el.dataset.circuit]=Number(el.value);
  if(result){
   const next={...s};start(null);s=next;paint();return;
  }
  paint();
 };
 $('#hb-lab').onchange=e=>start(tasks.find(t=>t.id===e.target.value)||null);
 $('#hb-pin').onclick=()=>{ref={...s};paint()};
 $('#hb-clean').onclick=()=>{ref={...s,leak:0};paint()};
 $('#hb-reset').onclick=()=>{if(result){start(task,true);return}s={...ref};paint()};
 start(null);
}
})();
