(() => {
'use strict';
const {esc,icon,shuffle}=Lab;
const modes={
 order:['Порядок действий','Нажимай на действия по порядку. Цифры покажут твой выбор.'],
 evidence:['Подтверди вывод','Отметь подходящие факты. Чтобы снять отметку, нажми ещё раз.'],
 measure:['Проверь расчёт','Можно писать с запятой или точкой. Впиши только число.'],
 choice:['Прими решение','Выбери один вариант и проверь решение.']
};
function readNumber(raw){
 const text=raw.trim().replace('−','-').replace(',','.');
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text))return null;
 const value=Number(text);
 return Number.isFinite(value)?value:null;
}
function measurement(r){
 return `<dl class="cf-given">${r.given.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 <label class="cf-field"><span>Твой ответ</span>
 <input class="cf-value" type="text" autocomplete="off" inputmode="${r.answer<0?'text':'decimal'}" maxlength="32">
 <strong>${esc(r.unit)}</strong></label>
 <details class="cf-hint"><summary>Как посчитать</summary><p>${esc(r.hint)}</p></details>`;
}
function options(r){
 const list=r.type==='order'?r.items:r.options;
 const menu=shuffle(list.map((_,i)=>i));
 if(r.type==='order'&&menu.every((v,i)=>v===i))menu.reverse();
 return `<div class="cf-options">${menu.map(i=>`<button type="button" data-cf-option="${i}" aria-pressed="false">
    <span class="cf-mark"></span><span>${esc(list[i])}</span></button>`).join('')}</div>`;
}

function render(root,task,onPass){
 const {title,brief,rounds}=task;
 root.innerHTML=`<section class="cf-case panel">
   <header class="cf-brief"><div class="cf-top"><span>${icon('flag',16)} Итоговое испытание</span><span class="cf-meter"></span></div>
     <h2>${esc(title)}</h2><p>${esc(brief)}</p></header>
   <div class="cf-body"></div></section>`;
 const panel=root.firstElementChild,body=panel.querySelector('.cf-body');
 function round(index){
   const r=rounds[index],order=r.type==='order',measure=r.type==='measure',multi=r.type==='evidence';
   const [name,help]=modes[r.type],last=index===rounds.length-1;
   const count=order?r.items.length:multi?r.correct.length:1;
   panel.querySelector('.cf-meter').innerHTML=`Раунд ${index+1} из ${rounds.length}
     <span aria-hidden="true">${rounds.map((_,i)=>`<i class="${i<index?'cf-done':i===index?'cf-active':''}"></i>`).join('')}</span>`;
   body.innerHTML=`<form class="cf-stage" data-round="${index}" data-mode="${r.type}">
     <div class="cf-mode">${esc(name)}</div>
     <h3 tabindex="-1">${esc(r.q)}</h3><p class="cf-instruction">${esc(help)}</p>
     ${measure?measurement(r):options(r)}
     <div class="cf-controls">
       ${order?`<button type="button" class="cf-undo btn" disabled>${icon('back',16)} Отменить шаг</button>`:''}
       ${order||multi?'<span class="cf-count" aria-live="polite"></span>':''}
       <button type="submit" class="btn primary cf-check">Проверить ${icon('check',17)}</button>
     </div>
   </form>
   <div role="status" class="cf-feedback"></div>
   <button type="button" class="btn primary ${last?'cf-finish':'cf-next'}" hidden>${last?'Завершить испытание':'Следующий раунд'} ${icon('next',17)}</button>`;
   const form=body.querySelector('form'),status=body.querySelector('.cf-feedback'),next=status.nextElementSibling;
   const buttons=[...form.querySelectorAll('[data-cf-option]')],input=form.querySelector('input'),undo=form.querySelector('.cf-undo');
   const selection=[];
   let solved=false;
   const current=()=>root.contains(form);
   function feedback(text,correct=false){
     status.classList.toggle('cf-right',correct);
     status.textContent=text;
     if(text)status.scrollIntoView({block:'nearest'});
   }
   function update(){
     status.textContent='';
     if(undo)undo.disabled=!selection.length;
     if(multi||order)form.querySelector('.cf-count').textContent='Выбрано '+selection.length+' из '+count;
     buttons.forEach(button=>{
       const i=selection.indexOf(+button.dataset.cfOption);
       button.setAttribute('aria-pressed',String(i!==-1));
       button.querySelector('.cf-mark').innerHTML=i<0?'':order?String(i+1):icon('check',16);
       button.disabled=order&&i>=0;
     });
   }
   if(undo)undo.onclick=()=>{
     if(solved||!current())return;
     const i=selection.pop();update();
     buttons.find(b=>+b.dataset.cfOption===i)?.focus({preventScroll:true});
   };
   if(input)input.oninput=()=>{if(!solved)status.textContent=''};
   for(const b of buttons)b.onclick=()=>{
     if(solved||!current())return;
     const i=+b.dataset.cfOption;
     if(!order&&!multi)selection.splice(0,selection.length,i);
     else if(multi&&selection.includes(i))selection.splice(selection.indexOf(i),1);
     else if(selection.length===count)return feedback('Достаточно выбрать '+count+' факта. Сначала сними одну отметку.');
     else selection.push(i);
     update();
     if(order)(buttons.find(btn=>!btn.disabled)||form.querySelector('.cf-check')).focus({preventScroll:true});
   };
   form.onsubmit=e=>{
     e.preventDefault();
     if(solved||!current())return;
     if(measure){
       const n=readNumber(input.value);
       if(n===null){
         input.focus();
         return feedback('Впиши число без единицы измерения. Например, 0,25 или 0.25.');
       }
       if(!Number.isFinite(r.answer)||Math.abs(n-r.answer)>1e-9){
         input.select();
         return feedback('Проверь расчёт. '+r.hint);
       }
     }else if(selection.length!==count){
       return feedback(order?'Собери все действия по порядку.':multi?'Выбери '+count+' факта, чтобы обосновать решение.':'Сначала выбери один вариант.');
     }else if(order){
       const first=selection.findIndex((value,i)=>value!==i);
       if(first>=0){
         selection.splice(first);update();
         return feedback('Вернись к шагу '+(first+1)+'. '+r.why);
       }
     }else if(multi){
       const matches=selection.filter(i=>r.correct.includes(i)).length;
       if(matches!==count)return feedback('Верно выбрано '+matches+' из '+count+'. '+r.why);
     }else if(selection[0]!==0)return feedback('Попробуй другое решение. '+r.why);
     solved=true;
     form.querySelectorAll('button,input').forEach(el=>el.disabled=true);
     form.querySelector('.cf-controls').hidden=true;
     feedback('Верно. '+r.why,true);
     next.hidden=false;
     next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});
   };
   next.addEventListener('click',()=>{
     if(!solved||!current()||next.disabled)return;
     next.disabled=true;
     if(last)onPass();else round(index+1);
   });
   update();
   if(index>0){
     form.querySelector('h3').focus({preventScroll:true});
     panel.scrollIntoView({block:'start'});
   }
 }
 round(0);
}
window.CampaignFinals={render};
})();
