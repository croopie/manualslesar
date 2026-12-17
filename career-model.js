(() => {
'use strict';
const {get,set,day}=Lab;
const chapters=['Первый осмотр','Замеры и допуски','Детали в движении','Масло и гидравлика'];
const rewards={
 l01:['Сигнальный жилет','Жилет помогает быть заметнее. В слепой зоне он не заменит связь с машинистом.','Выбрать безопасный путь на плане','#course/l01'],
 l03:['Замок с биркой','Предупреждает о блокировке на время работ. Остаточное давление проверяют отдельно по инструкции машины.','Разобрать скрытые источники энергии','#course/l03'],
 l13:['Трещотка с головкой','У головки два размера. Один под гайку, другой под квадрат привода.','Разобраться в маркировке инструмента','#course/l13'],
 l07:['Линейка','Сначала найди ноль и цену деления. Через каждые 10 миллиметров начинается следующий сантиметр.','Прочитать настоящую шкалу на рисунке','#math/ruler'],
 l15:['Штангенциркуль','Наружный диаметр измеряют большими губками. Для точного зазора может понадобиться более точный прибор.','Потренироваться читать размер','#math/caliper'],
 l09:['Палец и втулка','Чтобы найти диаметральный зазор, вычти диаметр пальца из внутреннего диаметра втулки. Сверь единицы.','Сравнить зазор с картой ремонта','#course/l09'],
 l21:['Подшипник','Позволяет валу вращаться в опоре. Если на дорожке трещина, каждый проход ролика через неё создаёт удар.','Найти повреждение на фото','#damage/mech-spalling'],
 l24:['Шестерня','Маленькая шестерня приводит большую в движение. За один оборот маленькой большая делает лишь часть оборота.','Посмотреть, как работает коробка','#garage/gearbox'],
 l27:['Воздушный фильтр','Ловит пыль на впуске. По одному цвету складок нельзя судить о сопротивлении потоку.','Рассмотреть фильтр на фото','#damage/motor-air-filter'],
 l29:['Маслёнка','Так выглядит символ системы смазки. При тревоге давления нужно безопасно остановиться и заглушить двигатель по инструкции.','Разобрать сигнал давления масла','#guide/oil-pressure'],
 l49:['Гидроцилиндр','Превращает энергию жидкости в прямое движение. На одной и той же стороне поршня больший расход даёт большую скорость.','Изменить подачу на стенде','#hydraulics'],
 l12:['Секундомер','По времени и объёму можно узнать расход. Например, 2 литра за полминуты при ровном потоке дают 4 литра в минуту.','Рассчитать расход по шагам','#math/flow']
};
const jobs=[...careerStart,...careerNext].map(j=>({...j,reward:rewards[j.id],words:j.en.replace(/\.$/,'').split(' ')}));
const empty=()=>({jobs:[],bays:0,active:null});
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const shape=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(' ')===keys;
const delays=[10*60000,day,3*day,7*day,14*day,30*day];
function valid(s){
 if(!shape(s,'active bays jobs')||!Array.isArray(s.jobs)||!int(s.bays,chapters.length))return false;
 const n=s.jobs.length,a=s.active;
 if(n>jobs.length||n<s.bays*3||n>s.bays*3+3)return false;
 if(!s.jobs.every((r,i)=>shape(r,'due id level reviews')&&r.id===jobs[i].id&&int(r.due,8640000000000000)&&
   int(r.level,delays.length-1)&&int(r.reviews,1000000)&&r.level<=r.reviews+1))return false;
 if(a===null)return true;
 if(n===jobs.length||n===s.bays*3+3||!shape(a,'help pick step words')||!int(a.step,2)||typeof a.help!=='boolean'||
   !(a.pick===null||int(a.pick,2))||!Array.isArray(a.words))return false;
 if(a.step!==2)return a.words.length===0&&(a.pick===null||a.pick===0||a.help);
 return a.pick===null&&new Set(a.words).size===a.words.length&&a.words.every(i=>int(i,jobs[n].words.length-1));
}
function state(){
 const s=get('career',null);
 return valid(s)?s:empty();
}
const save=s=>{
 if(!valid(s))throw Error('Неверный этап карьеры');
 set('career',s);
};
const due=(s,now=Date.now())=>s.jobs.filter(r=>r.due<=now).sort((a,b)=>a.due-b.due);
const stage=s=>s.bays===chapters.length?'path':s.jobs.length===s.bays*3+3?'challenge':'job';
function summary(s=state()){
 return {won:s.jobs.length,bays:s.bays,remembered:s.jobs.filter(r=>r.level>=2).length,due:due(s).length};
}
function complete(s){
 const j=jobs[s.jobs.length],a=s.active;
 if(stage(s)!=='job'||a?.step!==2||a.words.map(i=>j.words[i]).join(' ')+'.'!==j.en)return false;
 const level=a.help?0:1;
 s.jobs.push({id:j.id,level,reviews:0,due:Date.now()+delays[level]});
 s.active=null;save(s);
 return true;
}
function review(s,r,ok){
 if(!s.jobs.includes(r)||r.due>Date.now())return false;
 r.level=ok?Math.min(r.level+1,delays.length-1):0;
 r.due=Date.now()+delays[r.level];r.reviews++;save(s);
 return true;
}
function practice(r){
 const j=jobs.find(x=>x.id===r.id);
 // Alternate a new situation with an earlier one. Reading the lesson never advances the schedule.
 return r.reviews%2?j.trial:j.recall;
}
function path(){
 const chapters=careerPath(),all=chapters.flatMap(c=>c.steps);
 const current=chapters.find(c=>c.steps.some(x=>!x.done)),next=current?.steps.find(x=>!x.done);
 return {chapters,all,current,next,count:all.filter(x=>x.done).length};
}
window.Career={chapters,jobs,state,save,valid,due,stage,summary,complete,review,practice,path};
})();
