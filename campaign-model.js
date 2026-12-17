(() => {
'use strict';
const {get,set,day}=Lab;
const finalCases=[...campaignEarlyFinals,...campaignLateFinals];
const workshops={...campaignPractice,...campaignRadio};
const briefs={...campaignBasic,...campaignSystems,...campaignFleet,...campaignSpec};
const index=new Map();
function radioHint(l){
 const starts=l.en.split(' ');
 const lead=starts.slice(0,Math.min(2,starts.length-2)).join(' ');
 if(l.en.endsWith('?'))return 'Это вопрос. Поставь в начало «'+lead+'» и уточни необходимую деталь.';
 if(l.en.includes(' but '))return 'Свяжи два наблюдения через but («но»). Начни с «'+lead+'».';
 if(l.en.includes(' did not '))return 'О прошлом говорим через did not и глагол без окончания. Начни с «'+lead+'».';
 if(/^(Check|Measure|Use|Keep|Stop|Find|Save|Set|Compare|Trace|Record|Do|Inspect|Wait) /.test(l.en))return 'Поручение начинается с действия. Первое слово — '+starts[0]+'.';
 return 'Начало фразы — «'+lead+'». Дальше уточни, о чём идёт речь.';
}
function dossier(step,chapter,pos){
 const id=step.href.slice(1),[section,key]=id.split('/');
 const lesson=section==='course'?lessons.find(l=>l.id===key):null;
 let data=workshops[id];
 if(lesson){
   const [q,correct,second,third,why]=briefs[key];
   data={brief:step.why,explain:lesson.simple,practice:{q,options:[correct,second,third],why},
     trial:lesson.quiz[0],recall:lesson.quiz[1],en:lesson.en,ru:lesson.ru,hint:radioHint(lesson)};
 }
 const job={...data,id,chapter,pos,lesson,section,key,number:index.size+13,
   title:step.title,href:step.href,goal:step.why,words:data.en.slice(0,-1).split(/\s+/)};
 index.set(id,job);
 return job;
}
const chapters=careerPath().map((c,n)=>({
 title:c.title,tool:campaignTools[n],final:finalCases[n],
 jobs:c.steps.map((t,i)=>dossier(t,n,i))
}));
const total=index.size;
const hasBadge=(s,j)=>Object.hasOwn(s.cards,j.id);
const pending=s=>chapters[s.cleared]?.jobs.find(j=>!hasBadge(s,j));
const finished=s=>s.cleared===chapters.length;
const next=s=>s.active?index.get(s.active.id):pending(s);
const nativePassed=j=>careerPath()[j.chapter].steps[j.pos].done;
const intervals=[600000,day,3*day,7*day,14*day,30*day];
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const shape=(o,names)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(' ')===names;
const readyForFinal=s=>!finished(s)&&!s.active&&!pending(s);
function valid(s){
 if(!shape(s,'active cards cleared last')||!int(s.cleared,chapters.length)||!s.cards||typeof s.cards!=='object'||Array.isArray(s.cards))return false;
 if(s.last!==null&&(!index.has(s.last)||!s.cards[s.last]||s.cards[s.last].legacy))return false;
 for(const [id,r] of Object.entries(s.cards)){
   const j=index.get(id);if(!j)return false;
   if(shape(r,'legacy')&&r.legacy===true)continue;
   if(j.chapter>s.cleared||!shape(r,'due level reviews')||!int(r.reviews,1000000)||!int(r.level,5)||r.level>r.reviews+1||
     !int(r.due,8640000000000000))return false;
 }
 if(chapters.slice(0,s.cleared).some(c=>c.jobs.some(j=>!hasBadge(s,j))))return false;
 const a=s.active;
 if(a===null)return true;
 if(!shape(a,'answers help id phase pick words')||!index.has(a.id)||typeof a.help!=='boolean'||!Array.isArray(a.words)||!Array.isArray(a.answers))return false;
 const j=index.get(a.id);
 if(j.chapter>s.cleared||(!hasBadge(s,j)&&j!==pending(s)))return false;
 if(a.phase==='brief')return !a.words.length&&!a.answers.length&&(a.pick===null||int(a.pick,2)&&(a.pick===0||a.help));
 if(a.pick!==null)return false;
 if(a.phase==='test')return !!j.lesson&&!a.words.length&&a.answers.length<=2&&a.answers.every(v=>int(v,2))&&
   (a.answers.length<2||a.help||a.answers.every((v,k)=>v===j.lesson.quiz[k].correct));
 if(a.phase==='bench')return !j.lesson&&!a.words.length&&!a.answers.length;
 return a.phase==='radio'&&!a.answers.length&&new Set(a.words).size===a.words.length&&a.words.every(v=>int(v,j.words.length-1));
}
function save(s){
 if(!valid(s))throw Error('Некорректный этап заявки');
 set('campaign',s);
}
function state(){
 const raw=get('campaign',null);
 if(valid(raw))return raw;
 // A 3.5 save may have completed any subset of the original 163 tasks.
 // Import it once. Future credit requires the dossier and the radio message.
 const s={active:null,cards:{},cleared:0,last:null};
 if(Career.state().bays===4){
   for(const c of careerPath())for(const t of c.steps)if(t.done)s.cards[t.href.slice(1)]={legacy:true};
   save(s);
 }
 return s;
}
function begin(s,j){
 if(!j||s.active||j.chapter>s.cleared||(!hasBadge(s,j)&&pending(s)!==j))return false;
 s.active={id:j.id,phase:'brief',help:false,pick:null,answers:[],words:[]};
 save(s);return true;
}
function complete(s){
 const a=s.active;
 if(a?.phase!=='radio')return false;
 const j=index.get(a.id);
 if(a.words.length!==j.words.length||a.words.some((v,k)=>j.words[v]!==j.words[k]))return false;
 const old=s.cards[j.id];
 // Do not farm stars by replaying a closed order.
 if(!old||old.legacy){
   const level=a.help?0:1;
   s.cards[j.id]={due:Date.now()+intervals[level],level,reviews:0};
 }
 s.active=null;s.last=j.id;save(s);return true;
}
const due=(s,now=Date.now())=>Object.keys(s.cards).filter(id=>s.cards[id].due<=now).sort((a,b)=>s.cards[a].due-s.cards[b].due);
function recall(s,id,ok){
 const r=s.cards[id];
 if(!r||r.legacy||r.due>Date.now())return false;
 r.level=ok?Math.min(5,r.level+1):0;r.reviews++;
 r.due=Date.now()+intervals[r.level];save(s);return true;
}
function claim(n){
 const s=state();
 if(s.cleared!==n||!readyForFinal(s))return false;
 s.cleared++;save(s);return true;
}
function summary(){
 const s=get('campaign',null),cards=Object.values(s?.cards||{});
 return {won:cards.length,cleared:s?.cleared||0,remembered:cards.filter(x=>x?.level>=2).length,total};
}
window.Campaign={chapters,index,hasBadge,finished,next,pending,readyForFinal,nativePassed,valid,save,state,begin,complete,due,recall,claim,summary};
})();
