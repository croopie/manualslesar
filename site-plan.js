(() => {
'use strict';
const svg=(desc,body)=>'<svg viewBox="0 0 500 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+desc+'" font-family="Arial,sans-serif" font-size="15" fill="#242843"><rect x="2" y="2" width="496" height="236" rx="14" fill="#f5f6fb"/>'+body+'</svg>';
const yard=svg('Учебная стоянка. От входа до цеха путь А идёт через площадку позади погрузчика, Б идёт по внешнему пешеходному коридору за ограждением.',`
  <path d="M37 116V30H464V116" fill="none" stroke="#dfe8ee" stroke-width="36" stroke-linejoin="round"/>
  <path d="M37 116V30H464V116" fill="none" stroke="#5c49cb" stroke-width="4" stroke-dasharray="9 5"/>
  <g stroke="#495672" stroke-width="5" fill="none"><path d="M63 89V56H438V89"/><path d="M105 50V62 M181 50V62 M318 50V62 M394 50V62"/></g>
  <rect x="145" y="15" width="210" height="28" rx="7" fill="white"/><text x="250" y="34" text-anchor="middle">Б · пешеходная дорожка</text>
  <path d="M63 123H438" stroke="#5c49cb" stroke-width="5" stroke-dasharray="8 5"/>
  <rect x="10" y="105" width="65" height="37" rx="8" fill="#313953"/><text x="42" y="129" text-anchor="middle" fill="white">Вход</text>
  <rect x="425" y="105" width="65" height="37" rx="8" fill="#313953"/><text x="457" y="129" text-anchor="middle" fill="white">Цех</text>
  <rect x="100" y="105" width="99" height="32" rx="6" fill="white"/><text x="149" y="126" text-anchor="middle">А · напрямую</text>
  <g stroke="#a23c21" stroke-width="2.5" fill="none"><path d="M262 142V82M253 92L262 82 271 92"/></g>
  <text x="283" y="86" font-size="14">Задний ход</text>
  <g stroke="#37425f" stroke-width="2"><rect x="232" y="149" width="60" height="61" fill="#ffc55c" rx="10"/>
  <path d="M228 157V172 M295 157V172 M228 189V203 M295 189V203" stroke-width="10"/>
  <rect x="242" y="166" width="40" height="24" rx="5" fill="#496079"/>
  <path d="M249 191V222M276 191V222" stroke-width="5"/><rect x="218" y="214" width="87" height="15" rx="2" fill="#eea336"/></g>
  <text x="80" y="180">Погрузчик</text><path d="M167 176H214" stroke="#495672"/><text x="325" y="227">Ковш</text>`);
const energy=svg('Опасная энергия может оставаться в батарее, пружине или поднятой стреле после остановки двигателя.',`
  <g fill="white"><rect x="10" y="12" width="152" height="216" rx="11"/><rect x="174" y="12" width="152" height="216" rx="11"/><rect x="338" y="12" width="152" height="216" rx="11"/></g>
  <g stroke="#334361" stroke-width="3"><rect x="35" y="77" width="100" height="74" rx="7" fill="#ced8ea"/><path d="M54 76V60H65V76M106 76V60H117V76" fill="#55698a"/><path d="M50 97H69M59 88V106M103 97H122"/></g>
  <g fill="none" stroke-width="6" stroke="#4a5c7c"><path d="M206 53H294 M206 158H294"/><path d="M226 55L273 65 226 78 273 90 226 103 273 116 226 128 273 140 226 156" stroke-linejoin="round"/></g>
  <path d="M356 157H428V133H356ZM364 131L442 49 457 62 391 134Z" stroke="#334361" stroke-width="3" fill="#ffc252"/>
  <g text-anchor="middle"><text x="86" y="195">Батарея</text><text x="250" y="195">Сжатая пружина</text><text x="414" y="195">Стрела поднята</text></g>`);
const base=window.printCircuit;
window.printCircuit=id=>id==='l01'?yard:id==='l03'?energy:base(id);
window.addSitePlan=(root,id)=>{
 if(!['l01','l03'].includes(id))return;
 const box=root.querySelector('.task-box');
 box.insertAdjacentHTML('afterbegin','<figure class="yard-plan">'+(id==='l01'?yard:energy)+'</figure>');
 if(id==='l01'){
   box.insertAdjacentHTML('beforeend','<div class="flow-btns"><button class="btn" data-path="a">А · напрямую</button><button class="btn" data-path="b">Б · за ограждением</button></div><p role="status"></p>');
   box.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{
    const ok=b.dataset.path==='b',msg=box.querySelector('[role=status]');
    msg.className='learn-box '+(ok?'good':'retry');
    msg.textContent=ok?'Верно. На плане ограждение отделяет пешехода от рабочей зоны. На площадке согласуйте маршрут с ответственным.':'Путь А пересекает зону заднего хода. Машинист может не увидеть пешехода. Найдите на плане путь за ограждением.';
   });
 }
};
})();
