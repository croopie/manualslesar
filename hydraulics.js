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
window.renderHydraulics=root=>{
 let motion=false,last=0,pos=0,frame=0,index=0,run=false;
 const parameters=[['flow','Подача насоса','л/мин',0,60,20],['diameter','Диаметр поршня','мм',40,150,80],['load','Сопротивление нагрузки','кН',0,120,25],['relief','Предел давления','бар',40,260,150]];
 root.innerHTML=`<div class="hydro-grid"><section class="panel hyd-view"><div class="row-flex"><span class="eyebrow">Учебный стенд</span><span id="hyd-state"></span></div>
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
 root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(!run||!reached)return;const ok=+b.dataset.a===exp[3];const completed=get('hydraulics',[]);if(ok&&!completed.includes(index))set('hydraulics',[...completed,index]);$('#hyd-fb').innerHTML='<div class="learn-box '+(ok?'good':'retry')+'" style="margin-top:14px"><strong>'+(ok?'Опыт засчитан':'Сверьте наблюдение')+'</strong><p>'+esc(exp[4])+'</p></div>';if(ok)root.querySelector('[data-exp="'+index+'"]').textContent='✓ '+(index+1)+'. '+exp[0];run=false;reached=false;$('#hyd-choice').hidden=true;$('#hyd-prepare').textContent='Повторить опыт';$('#hyd-note').textContent=ok?'Выберите следующий опыт или повторите этот.':'Сверьте объяснение и повторите опыт с исходными условиями.'})
 }
 experiments();paint()
};
})();
