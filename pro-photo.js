(() => {
'use strict';
const {esc,icon}=Lab;
const tasks=window.proPhotoBank;
const shuffle=items=>{
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
};
function render(box,i,api){
 const {shots,brief,id}=tasks[i],n=shots.length;
 const validIndex=x=>Number.isInteger(x)&&x>=0&&x<n;
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&x>=0&&x<=100);
 const inside=(item,[x,y])=>item.zones.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
 function initial(){
   const d=api.draft;
   if(d?.id===id&&Array.isArray(d.queue)&&d.queue.length&&d.queue.length<=n&&
      d.queue.every(validIndex)&&new Set(d.queue).size===d.queue.length&&
      Number.isInteger(d.step)&&d.step>=0&&d.step<=3&&typeof d.help==='boolean'&&
      (d.pin===null||point(d.pin))&&(d.step<2||d.failed||d.pin&&inside(shots[d.queue[0]],d.pin))&&
      typeof d.failed==='boolean'&&(!d.failed||d.step===3))return d;
   return {id,queue:shuffle(shots.map((_,k)=>k)),step:0,pin:null,help:false,failed:false};
 }
 const s=initial();
 const $=sel=>box.querySelector(sel);
 const now=()=>shots[s.queue[0]];
 let zoom=false;
 function mark(pin,kind){
   return '<span aria-hidden="true" class="pp-mark '+kind+'" style="left:'+pin[0]+'%;top:'+pin[1]+'%"></span>';
 }
 function clue(item){
   const [a,b,c,d]=item.zones[0];
   return [(a+c)/2,(b+d)/2];
 }
 function pins(){
   const item=now(),right=s.pin&&inside(item,s.pin);
   return (s.pin?mark(s.pin,s.step===3?(right?'pp-green':'pp-red'):''):'')+
     ((s.step===3&&!right)||(s.help&&s.step===1)?mark(clue(item),'pp-green'):'');
 }
 function choose(options){
   return shuffle(options).map(x=>'<button type="button" class="btn pp-pick" data-answer="'+esc(x)+'">'+esc(x)+'</button>').join('');
 }
 function answer(t){
   if(s.step===0){
     return '<h2>Что видно на снимке?</h2>'+choose([t.sign,...t.alternatives]);
   }
   if(s.step===1)return '<h2>'+esc(t.target)+'</h2><p>Коснись снимка или выбери точку стрелками на клавиатуре. Метку можно перенести до проверки.</p>'+
    '<button type="button" class="btn primary" data-act="locate" '+(s.pin?'':'disabled')+'>Проверить точку</button>';
   if(s.step===2)return '<h2>Что ещё нужно проверить?</h2><p>'+esc(t.sign)+'.</p>'+choose([t.check,t.wrong]);
   const again=s.help||s.failed;
   return '<span class="pp-result '+(again?'pp-repeat':'')+'">'+(s.failed?(!s.pin?'Признак другой':inside(t,s.pin)?'Нужна другая проверка':'Мимо участка · ориентир в зелёном круге'):s.help?'С подсказкой':'Принято')+'</span>'+
    '<h2>'+esc(t.sign)+'</h2><p>'+esc(t.why)+'</p><p><strong>Следующий шаг</strong><br>'+esc(t.check)+'.</p>'+
    (again?'<p class="muted">Этот снимок вернётся в конце очереди. Для зачёта пройди три шага самостоятельно.</p>':'')+
    '<button type="button" class="btn primary" data-act="next">'+(s.queue.length===1&&!again?'Сдать осмотр':again&&s.queue.length===1?'Попробовать ещё раз':'Следующий снимок')+' '+icon('next',16)+'</button>';
 }
 function act(action,value){
   const t=now();
   if(action==='zoom'){
     zoom=!zoom;
     $('.pp-view').classList.toggle('pp-zoom',zoom);
     $('[data-act="zoom"]').textContent=zoom?'Весь снимок':'Увеличить';
     if(zoom){
       const frame=$('.pp-view'),img=$('.pp-image');
       frame.scrollLeft=(img.clientWidth-frame.clientWidth)/2;
       frame.scrollTop=(img.clientHeight-frame.clientHeight)/2;
     }
     return;
   }
   if(action==='hint'&&s.step<3){
     api.hint();s.help=true;
   }else if(action==='next'&&s.step===3){
     const last=s.queue.shift();
     if(s.failed||s.help)s.queue.push(last);
     if(!s.queue.length){
       api.finish('Все снимки разобраны · '+n+' из '+n+'. Ты отметил нужные участки и выбрал, что проверить дальше.');
       return;
     }
     Object.assign(s,{step:0,pin:null,failed:false,help:false});
     zoom=false;
   }else{
     let ok;
     if(action==='locate'&&s.step===1&&s.pin)ok=inside(t,s.pin);
     else if(action==='answer'&&(s.step===0||s.step===2))ok=value===(s.step?t.check:t.sign);
     else return;
     if(ok)s.step++;
     else{
       s.failed=true;s.step=3;
       api.hint();
     }
     if(s.step===3)zoom=false;
   }
   draw();
   if(box.getBoundingClientRect().top<0)box.scrollIntoView({block:'start'});
 }
 function draw(){
   api.save(s);
   const t=now(),stage=['Признак','Место','Проверка','Разбор'][s.step];
   const aim=s.step===1;
   box.innerHTML='<p class="pp-intro">'+esc(brief)+'</p><section class="panel pp-main">'+
     '<div class="pp-bar"><strong>Принято · '+(n-s.queue.length)+' / '+n+'</strong>'+
     '<span>'+stage+' · '+(s.step===3?'итог':(s.step+1)+' / 3')+'</span></div>'+
     '<div class="pp-body"><div class="pp-left">'+
     '<div class="pp-view '+(zoom?'pp-zoom':'')+'"><div class="pp-image" '+(aim?'role="button" tabindex="0" aria-label="Выбери точку стрелками, нажми Enter для проверки"':'')+'>'+
     '<img draggable="false" src="'+t.src+'" alt="'+esc(t.part)+'"><div class="pp-pins">'+pins()+'</div></div></div>'+
     '<div class="pp-tools"><span><b>'+esc(t.part)+'</b><br><span lang="en">'+esc(t.en)+'</span></span>'+
     '<button type="button" class="btn" data-act="zoom">'+(zoom?'Весь снимок':'Увеличить')+'</button></div>'+
     '<div class="pp-source">Фото · <a href="'+esc(t.source)+'" target="_blank" rel="noopener noreferrer">'+esc(t.author)+'</a> · '+
     '<a href="'+esc(t.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(t.license)+'</a></div></div>'+
     '<div class="pp-right" aria-live="polite">'+answer(t)+
     (s.step===3?'':s.help?'<p class="pp-tip">'+esc([t.sign,'Зелёный круг показывает один из подходящих участков.',t.why][s.step])+'</p>':
      '<button type="button" class="pp-help" data-act="hint">Подсказка · затем повтор</button>')+
     '</div></div></section><p class="pp-note">Проверки на технике проводит специалист после безопасной остановки и изоляции по инструкции. По одному фото нельзя разрешить работу машины.</p>';
   box.querySelectorAll('[data-act]').forEach(el=>el.onclick=()=>act(el.dataset.act));
   box.querySelectorAll('[data-answer]').forEach(el=>el.onclick=()=>act('answer',el.dataset.answer));
   if(!aim)return;
   const image=$('.pp-image');
   function put(x,y){
     s.pin=[x,y].map(v=>Math.max(0,Math.min(100,v)));
     $('.pp-pins').innerHTML=pins();
     $('[data-act="locate"]').disabled=false;
     api.save(s);
   }
   image.onclick=e=>{
     const r=image.getBoundingClientRect();
     put(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);
   };
   function revealPin(){
     const frame=$('.pp-view'),[x,y]=s.pin;
     const px=image.clientWidth*x/100,py=image.clientHeight*y/100;
     if(px<frame.scrollLeft+15||px>frame.scrollLeft+frame.clientWidth-15)frame.scrollLeft=px-frame.clientWidth/2;
     if(py<frame.scrollTop+15||py>frame.scrollTop+frame.clientHeight-15)frame.scrollTop=py-frame.clientHeight/2;
   }
   image.onkeydown=e=>{
     const [x,y]=s.pin||[50,50];
     if(e.key==='Enter'||e.key===' '){
       e.preventDefault();
       if(s.pin)act('locate');else{put(x,y);revealPin()}
     }else if(e.key.startsWith('Arrow')){
       e.preventDefault();
       put(x+(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0),y+(e.key==='ArrowUp'?-2:e.key==='ArrowDown'?2:0));
       revealPin();
     }
   };
 }
 draw();
}
window.ProModules.photo={tasks:tasks.map(({id,title,brief})=>({id,title,brief})),render};
})();
