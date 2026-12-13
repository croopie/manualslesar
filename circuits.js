(() => {
'use strict';
const supply='#b24e14',back='#1d6d98',ink='#303a54',mute='#838b9d';
const labels=(items,size=17)=>items.map(([x,y,label])=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+ink+'" text-anchor="middle">'+label+'</text>').join('');
const wire=(d,color=ink)=>'<path fill="none" d="'+d+'" stroke="'+color+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
const arrow=(x,y,angle,color)=>'<path transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+color+'" d="M0 -10 8 7 -8 7Z"/>';
function valve(active){
  const squares=[
    wire('M32 118V2',supply)+arrow(32,49,0,supply)+wire('M88 2V118',back)+arrow(88,71,180,back),
    wire('M32 2V33 M20 33H44 M88 2V33 M76 33H100')+
      wire('M32 118V68H88V118',back)+arrow(60,68,90,back),
    wire('M32 2L88 118',back)+arrow(75,91,154,back)+
      '<path d="M32 118L88 2" stroke="white" stroke-width="11"/>'+wire('M32 118L88 2',supply)+arrow(75,29,26,supply)
  ];
  return '<svg viewBox="0 0 406 181" role="img" aria-label="Распределитель с тремя положениями. A и B сверху, P и T снизу. В среднем положении насос соединён с баком.">'+
    squares.map((paths,i)=>'<g transform="translate('+(23+120*i)+' 29)"><rect width="120" height="120" fill="'+(i===active?'#efeaff':'white')+'" stroke="'+ink+'" stroke-width="2"/>'+paths+
      labels([[32,-7,'A'],[88,-7,'B'],[32,142,'P'],[88,142,'T']])+'</g>').join('')+
      (active<0?'':'<rect x="'+(23+120*active)+'" y="29" width="120" height="120" fill="none" stroke="#6d51cf" stroke-width="4"/>')+'</svg>';
}
function lamp(active){
  const light=active===0, path=light?supply:mute;
  return `<svg viewBox="0 0 490 213" role="img" aria-label="Цепь батареи, предохранителя, выключателя и лампы. Обратный провод идёт к минусу батареи.">
  ${wire('M58 91V48H130 M188 48H286 M342 48H427V83',path)}
  <rect x="130" y="38" width="58" height="20" stroke="${ink}" stroke-width="3" fill="white"/>
  ${wire('M130 48H188',path)}
  ${wire(active===1?'M286 48L336 27':'M286 48H342',path)}
  <circle cx="286" cy="48" r="5" fill="${ink}"/><circle cx="342" cy="48" r="5" fill="${ink}"/>
  <circle cx="427" cy="108" r="25" fill="${light?'#ffdb7a':'#e7e9f0'}" stroke="${ink}" stroke-width="3"/>
  ${wire('M409 90L445 126 M445 90L409 126')}
  ${wire('M31 91H85 M43 109H73')}
  ${wire('M58 109V168H202 M264 168H427V133',light?back:mute)}
  ${active===2?wire('M202 159V177 M264 159V177','#ae3f2a'):wire('M202 168H264',light?back:mute)}
  ${light?arrow(98,48,90,supply)+arrow(367,168,-90,back):''}
  ${labels([[158,21,'Предохранитель'],[321,20,'Выключатель'],[22,85,'+'],[22,120,'−'],[117,108,'12 В'],[359,115,'Лампа'],[233,198,active===2?'Обрыв провода массы':'Обратный провод к минусу']])}
  </svg>`;
}
const diagrams={
  hyd01:{draw:valve,start:1,title:'Проследите путь масла',
    description:'В этой схеме A идёт к полости без штока. Оранжевая линия ведёт от насоса к цилиндру, синяя — к баку. Буквы повторены для удобства чтения.',
    options:['Левое','Нейтраль','Правое'],results:[
      'P → A, B → T. Масло заполняет полость без штока. При достаточном давлении шток выдвигается.',
      'P → T. Насос подаёт масло в бак. Поперечные черты у A и B показывают, что обе полости заперты. На реальной машине возможны утечки. Для работ под поднятым узлом нужна штатная механическая опора.',
      'P → B, A → T. При достаточном давлении шток втягивается. В месте пересечения линии не соединены.'
    ]},
  l37:{draw:lamp,start:0,title:'Когда загорится лампа?',
    description:'Для простоты вместо рамы нарисован обратный провод. Стрелки показывают условное направление тока во внешней цепи.',
    options:['Цепь цела','Выключатель открыт','Обрыв массы'],results:[
      'Выключатель замкнут. Есть путь от плюса через предохранитель, выключатель и лампу к минусу. Ток идёт, лампа горит.',
      'Контакты выключателя разомкнуты. Через лампу ток не проходит.',
      'Выключатель замкнут, но обратный путь прерван. Питание доходит до лампы, а света нет. По одному симптому нельзя заключить, что перегорела лампа.'
    ]}
};
window.printCircuit=id=>diagrams[id]?.draw(id==='hyd01'?-1:0)||'';
window.mountCircuit=(root,id)=>{
 const d=diagrams[id];
 if(!d)return;
 const box=document.createElement('section');
 box.className='circuit';
 box.innerHTML='<h3>'+d.title+'</h3><p>'+d.description+'</p><figure></figure><div class="flow-btns">'+
   d.options.map((label,i)=>'<button class="btn" data-state="'+i+'">'+label+'</button>').join('')+'</div><p role="status"></p>';
 const buttons=box.querySelectorAll('button');
 function show(n){
   box.querySelector('figure').innerHTML=d.draw(n);
   box.querySelector('[role=status]').textContent=d.results[n];
   buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.classList.toggle('primary',i===n)});
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i));
 root.querySelector('.reading .task-box').before(box);
 show(d.start);
};
})();
