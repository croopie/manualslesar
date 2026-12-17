'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:800}});
 try{
 page.setDefaultTimeout(10000);
 const wait=sel=>page.waitForSelector(sel);
 const click=sel=>page.locator(sel).first().click();
 const go=async detail=>page.evaluate(d=>new Promise(resolve=>{
   const hash='#career/'+d;
   if(location.hash===hash){renderRoute();resolve();return}
   addEventListener('hashchange',()=>resolve(),{once:true});
   Lab.route('career',d);
 }),detail);
 await click('[href="#career/pro"]');
 await wait('.pr-lead');
 const counts=await page.evaluate(()=>{
   const {desk,all}=Pro.status();
   return [desk.length,all.length,new Set(all.map(t=>t.key)).size,ProCases.reduce((n,t)=>n+t.rounds.length,0)];
 });
 const photos=await page.evaluate(()=>proPhotoBank.length);
 assert.deepEqual(counts,[76+photos,94+photos,94+photos,22]);
 await go('pro-diagnosis-6');
 assert.equal(await page.locator('.pr-lead').count(),1);
 await click('.pr-lead .btn');
 await wait('#px-query');
 assert.equal(await page.locator('#px-calc').isVisible(),false);
 await page.fill('#px-initial','<img src=x> Возможно, насос');
 await page.fill('#px-query','неизвестно');
 await click('.px-ask button');
 assert.equal(await page.locator('.px-record').count(),0);
 await page.fill('#px-query','Время движений');
 await click('.px-ask button');
 await click('[data-px-help]');
 await go('pro');
 await click('.pr-lead .btn');
 await wait('#px-initial');
 await page.reload();
 await wait('#px-initial');
 assert.equal(await page.locator('#px-initial').inputValue(),'<img src=x> Возможно, насос');
 assert.equal(await page.locator('.px-record').count(),1);
 assert.equal(await page.locator('.px-help').count(),1);
 // Close one real task of each specialty to unlock the final investigation.
 const run=async section=>page.evaluate(async section=>{
   const q=s=>document.querySelector('#root '+s);
   const check=(x,msg)=>{if(!x)throw Error(section+' · '+msg+' · '+document.querySelector('#root').innerText.slice(-210))};
   const press=s=>{const b=q(s);check(b&&!b.disabled&&b.getClientRects().length,s);b.click()};
   const input=(s,v)=>{const el=q(s);check(el,s);el.value=v;el.dispatchEvent(new Event('input'))};
   const fits=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'mobile overflow');
   fits();
   if(section==='assembly'){
     const answer=()=>{press('[data-pa-pick="0"]');press('.pa-go')};
     for(let k=0;k<4;k++)press('[data-pa-part="'+k+'"]');
     answer();answer();answer();
     for(let k=3;k>=0;k--)press('[data-pa-part="'+k+'"]');
     answer();answer();
     const [a,b]=[...document.querySelectorAll('.pa-reading')].map(el=>Number(el.textContent.replace(',','.')));
     const v=Number((b-a).toFixed(2));
     input('#pa-value',String(v));press(v>=0.1&&v<=0.2?'#pa-pass':'#pa-stop');press('.pa-verify');press('.pa-go');
   }else if(section==='docs'){
     for(const x of ['0','2013','20']){
       if(x==='0')press('[data-pd-option="0"]');else input('.pd-value',x);
       press('.pd-check');press(x==='20'?'.pd-finish':'.pd-next');
     }
   }else if(section==='estimate'){
     press('[data-pe-option="0"]');
     const {b}=Lab.get('pro',{})['estimate/serial'].draft;
     const amounts=b?[45,77,85]:[37,69,77];
     for(let k=0;k<3;k++){
       if(k===2)press('.pe-submit');
       input('[data-pe-input="'+k+'"]',amounts[k]);
     }
     press('[data-pe-option="0"]');press('.pe-submit');press('.pe-submit');
   }else if(section==='talk'){
     for(const turn of ProModules.talk.tasks[0].turns){
       input('.pt-talk textarea',turn.sample);press('[data-pt-send]');press('[data-pt-next]');
     }
     press('[data-pt-finish]');
   }else if(section==='photo'){
     const task=proPhotoBank[0];
     for(let i=0;i<task.shots.length;i++){
       const state=Lab.get('pro',{})['photo/'+task.id].draft;
       const t=task.shots[state.queue[0]];
       press('[data-answer="'+CSS.escape(t.sign)+'"]');
       await q('.pp-image img').decode();
       const el=q('.pp-image'),rect=el.getBoundingClientRect(),[x,y,a,b]=t.zones[0];
       el.dispatchEvent(new MouseEvent('click',{clientX:rect.x+(x+a)*rect.width/200,clientY:rect.y+(y+b)*rect.height/200}));
       press('[data-act="locate"]');press('[data-answer="'+CSS.escape(t.check)+'"]');press('[data-act="next"]');
     }
   }else{
     const task=ProCases[section];
     for(const [n,r] of task.rounds.entries()){
       const answers=[
         ['гидроцилиндр','200','закрыть'],['патрубок','44','повторить замер'],['сцепление','340','закрыть'],
         ['втулка','0,68','закрыть'],['пух между радиаторами','1,6','оставить открытой'],['золотник','147','закрыть'],
         ['топливный фильтр','125','оставить открытой'],['направляющая','62','закрыть'],
         ['напорный фильтр','4,5','оставить открытой'],['уплотнение','60','закрыть']];
       const index=section<4?section:4+2*(section-4)+n;
       const [name,initial,firstVerdict]=answers[index];
       const repeat=!!Pro.status().s['diagnosis/'+task.id]?.at;
       const answer=repeat?['125','32','230','0,55','1,3','150','105','46','3,3','73'][index]:initial;
       const verdict=repeat&&section<4?(section===1?'закрыть':'повторить замер'):firstVerdict;
       for(const idx of [3,1,0]){
         input('#px-query',r.logs[idx].label);press('.px-ask button');
       }
       press('[data-px-log="3"]');press('[data-px-log="0"]');
       input('#px-cause',name);input('#px-calc',answer);
       press('.px-proof button');check(q('.px-proof .px-alert').textContent,'нет доказательств');
       press('[data-px-log="3"]');press('[data-px-log="1"]');
       input('#px-cause','не '+name);press('.px-proof button');check(q('.px-proof .px-alert').textContent,'принято отрицание');
       input('#px-cause',name);input('#px-calc','');press('.px-proof button');
       check(q('.px-proof .px-alert').textContent,'принято пустое число');
       if(repeat){
         input('#px-calc',initial);press('.px-proof button');
         check(q('.px-proof .px-alert').textContent,'принят старый расчёт');
       }
       input('#px-calc',answer);press('.px-proof button');
       check(!q('.px-first img'),'html в полях');
       input('#px-decision',verdict==='закрыть'?'оставить открытой':'закрыть');
       press('.px-control button');check(q('.px-control .px-alert').textContent,'поспешный вывод');
       input('#px-decision',verdict);press('.px-control button');
       fits();press('[data-px-forward]');
     }
   }
   check(q('.pr-result'),'не завершено');
   check(Pro.valid(Lab.get('pro',{})),'неверный формат');
   fits();
 },section);
 await run(0);
 const first=await page.evaluate(()=>Pro.status().s['diagnosis/boom']);
 assert.equal(first.solo,false);assert.equal(first.due-first.at,600000);
 for(const g of ['assembly','docs','photo','estimate','talk']){
   await click('.pr-result .primary');
   await page.waitForURL('**#career/pro-'+g+'-0');await wait('.pr-task');
   await run(g);
 }
 await click('.pr-result .primary');
 await page.waitForURL('**#career/pro-diagnosis-6');await wait('#px-query');await run(6);
 for(let i=1;i<=5;i++){await go('pro-diagnosis-'+i);await run(i)}
 const totals=await page.evaluate(()=>{
   const copy=backupTools.backup(),json=JSON.stringify(copy);
   for(const change of [s=>s.fake={},s=>s['diagnosis/boom'].at=-1,s=>s['diagnosis/boom'].level=100,
     s=>s['diagnosis/boom'].help='yes',s=>s['diagnosis/boom'].draft={v:'x'.repeat(8192)}]){
     const b=JSON.parse(json);change(b.data.pro);
     let failed=false;
     try{backupTools.parseBackup(JSON.stringify(b))}catch{failed=true}
     if(!failed)throw Error('Повреждённая копия принята');
   }
   const old=JSON.parse(json);delete old.data.pro;
   backupTools.restore(backupTools.parseBackup(JSON.stringify(old)).data);
   if(Pro.status().won)throw Error('Старый формат');
   backupTools.restore(backupTools.parseBackup(json).data);
   const s=Pro.status();return [s.won,s.badges.length,s.counts.diagnosis,s.counts.field];
 });
 assert.deepEqual(totals,[12,6,7,0]);
 await go('pro');await wait('.ps-streak .ps-now');
 await go('pro-diagnosis-0');await run(0);
 const early=await page.evaluate(()=>Pro.status().s['diagnosis/boom']);
 assert.ok(!early.solo&&early.attempts===2&&early.due===first.due,'Разминка изменила результат до срока');
 await page.evaluate(t=>{Date.now=()=>t},first.due+1);
 await go('pro');
 await click('.pr-status a');
 await wait('#px-query');await run(0);
 const replay=await page.evaluate(()=>[Pro.status().won,Pro.status().s['diagnosis/boom'].solo,Pro.status().due.length]);
 assert.deepEqual(replay,[12,true,0]);
 for(let i=1;i<=6;i++){await go('pro-diagnosis-'+i);await run(i)}
 assert.equal(await page.evaluate(()=>Pro.status().won),12);
 await page.reload();await wait('.px-book');
 assert.equal(await page.evaluate(()=>Pro.status().won),12);
 assert.deepEqual(errors,[]);
 console.log('Практикум · 6 отметок через интерфейс, 7 расследований, 10 диагнозов, ограничения финала, повтор, импорт и сохранение.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
