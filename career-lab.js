(() => {
'use strict';
const {esc}=Lab;
const svg=(alt,body,h=145)=>`<svg viewBox="0 0 330 ${h}" role="img" aria-label="${esc(alt)}" fill="#343058" text-anchor="middle" font-size="14" font-weight="600">${body}</svg>`;
const text=(x,y,t)=>`<text x="${x}" y="${y}">${esc(t)}</text>`;
function socket(){
 return svg('Две стороны торцевой головки. Шестигранник под гайку и квадрат под ручку.',`
 <g stroke="#393957" stroke-width="2">
 <circle cx="82" cy="45" r="39" fill="#c3ccdc"/><path d="M52 45l15-26h30l15 26-15 26H67Z" fill="#f5faff"/>
 <circle cx="248" cy="45" r="39" fill="#c3ccdc"/><path d="M228 25h40v40h-40z" fill="#f5faff"/>
 <path d="M67 19v52m30 0V19" stroke="#cbd3e2" stroke-width="1"/>
 <path d="M82 20v50m-5-43 5-7 5 7m-10 36 5 7 5-7 M229 45h38m-7-5 7 5-7 5m-24-10-7 5 7 5" fill="none" stroke="#6447cc"/></g>
 ${text(82,106,'Под гайку · 17 мм')}${text(248,106,'Под ручку · 1/2″')}`,115);
}
function ruler(mm){
 const unit=mm?'мм':'см';
 return svg('Сравнение длин от общей отметки ноль',`
 <rect x="16" y="60" width="298" height="42" rx="3" fill="#f7d482" stroke="#705136"/>
 ${Array.from({length:91},(_,k)=>`<path d="M${21+k*3.2} 60v${k%10===0?19:k%5===0?13:7}" stroke="#73512c"/>${k%10?'':text(21+k*3.2,96,mm?k:k/10)}`).join('')}
 ${[85,82].map((v,k)=>`<rect x="21" y="${k?109:28}" width="${v*3.2}" height="25" rx="4" fill="${k?'#b7c7da':'#cfc6ff'}" stroke="#454261"/>
 <path d="M${21+v*3.2} ${k?109:53}V60" stroke="#464165" stroke-dasharray="3 2"/>
 ${text(140,k?127:46,(k?'Второй':'Первый')+' · '+(mm?v:String(v/10).replace('.',','))+' '+unit)}`).join('')}
 ${text(165,18,'Шкала в '+unit)}`);
}
// Equal tooth pitch and a 2:1 ratio. Each click turns the input by a quarter revolution.
function gear(cx,r,count,offset){
 const pitch=360/count;
 return `<g transform="translate(${cx} 91)"><g class="cr-gear">
 <g transform="rotate(${offset})" fill="${count===20?'#ffca63':'#b5a4f9'}" stroke="#322f54" stroke-width="1.6">
 ${Array.from({length:count},(_,i)=>`<path d="M-3.8 ${-r+4}l1.7-7h4.2l1.7 7Z" transform="rotate(${i*pitch})"/>`).join('')}
 <circle r="${r-3}"/><circle r="${r*.59}" fill="#fffcf6"/><circle r="${r*.24}" fill="#95a4b6"/></g>
 <path d="M0 ${-r*.3}V${-r*.86}" stroke="#4c3456" stroke-width="4" stroke-linecap="round"/>
 <circle cy="${-r*.78}" r="5" fill="#de5545" stroke="white" stroke-width="1.5"/></g></g>`;
}
function flowDiagram(reversed){
 const a=reversed?'B':'A',b=reversed?'A':'B';
 return svg('Поток через распределитель',`<rect x="14" y="4" width="302" height="96" rx="13" fill="#eeebff"/>
 ${['P','T',a,b].map((letter,i)=>{
  const x=i<2?39:291,y=i%2?74:30;
  return `<circle cx="${x}" cy="${y}" r="16" fill="white"/>${text(x,y+5,letter)}`;
 }).join('')}
 <path d="M62 39H266l-7-5m7 5-7 5" fill="none" stroke="#d66a19" stroke-width="3"/>
 <path d="M267 83H63l7-5m-7 5 7 5" fill="none" stroke="#2877b5" stroke-width="3"/>
 ${text(165,28,'От насоса в цилиндр')}${text(165,73,'Из цилиндра в бак')}`,106);
}
window.careerLab=(box,id)=>{
 const views={
   l13:socket,
   l07:()=>ruler(false),
   l24:()=>svg('Маленькая шестерня передаёт вращение большой',gear(76,40,20,0)+gear(196,80,40,4.5)+text(68,191,'20 зубьев')+text(205,191,'40 зубьев'),199),
   l27:()=>'<div class="cr-intake">Воздух → Фильтр → Компрессор<br>↓<br>Рукав → Цилиндры двигателя</div>',
   l49:()=>flowDiagram(false),
   l12:()=>'<div class="cr-amount"><div><b>30 секунд</b><span>3 литра</span></div><div><b>Ещё 30 секунд</b><span>3 литра</span></div></div>'
 };
 if(!views[id])return;
 const action={l07:'Показать в миллиметрах',l24:'Повернуть малую на ¼ оборота',l49:'Переключить распределитель'}[id];
 box.insertAdjacentHTML('beforeend',`<div class="cr-lab"><figure>${views[id]()}</figure>${action?`<button type="button" class="btn" data-lab-button>${action}</button><p role="status"></p>`:''}</div>`);
 if(!action)return;
 let turn=0;
 const btn=box.querySelector('[data-lab-button]'),fig=btn.previousElementSibling,info=btn.nextElementSibling;
 btn.onclick=()=>{
   turn++;
   const odd=turn%2===1;
   if(id==='l24'){
     fig.querySelectorAll('.cr-gear').forEach((el,i)=>el.style.transform='rotate('+(i?-45:90)*turn+'deg)');
     info.textContent='Прошло зубьев · '+(turn*5)+'. Следи за красными метками.';
   }else if(id==='l07'){
     fig.innerHTML=ruler(odd);btn.textContent=odd?'Показать в сантиметрах':action;
   }else{
     fig.innerHTML=flowDiagram(odd);
     btn.textContent=odd?'Вернуть исходное положение':action;
     info.textContent=odd?'Сейчас наполняется B. Задание относится к исходному положению.':'Исходное положение. Наполняется A.';
   }
 };
};
})();
