'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {open}=require('./browser.cjs');

async function main(){
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{acceptDownloads:true});
 try{
   page.setDefaultTimeout(12000);
   const first=page.locator('.mm-entry');
   await first.click();
   await page.waitForSelector('.mm-machine');
   assert.equal(await page.locator('.mm-machine').count(),15);
   assert.equal(await page.locator('.mm-machine .mm-illustration svg').count(),15);
   assert.equal(await page.locator('#cr-library').isVisible(),false);
   for(const width of [320,360,768,1024,1440]){
     await page.setViewportSize({width,height:800});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Гараж '+width);
   }
   // The offline context can download a blob, but cannot open a second HTTP connection.
   const file=await page.getAttribute('.mm-pdf','href');
   assert.equal(file,'machine-guide.pdf');
   const reference=fs.readFileSync(path.join(__dirname,'..',file));
   if(packed){
     const [pdf]=await Promise.all([page.waitForEvent('download'),page.locator('.mm-pdf').click()]);
     assert.ok(fs.readFileSync(await pdf.path()).equals(reference));
   }
   assert.equal(await page.locator('#embedded-machine-guide\\.pdf').count(),+packed);
   await page.setViewportSize({width:360,height:800});
   await page.click('.mm-machine[href="#garage/map~tractor"]');
   await page.click('.mm-option[href$="~cooling"]');
   await page.locator('.mm-option').filter({hasText:'Отвод тепла'}).first().click();
   await page.click('.mm-option[href$="~radiator"]');
   await page.locator('[data-mm-part=radiator]').waitFor();
   await page.click('[data-mm-memo]');
   const question=await page.inputValue('textarea[name=question]');
   assert.match(question,/Радиатор/i);
   await page.click('#overlay form button.primary');
   assert.equal(await page.evaluate(()=>Object.values(Lab.get('memo',{}))[0].source),new URL(page.url()).hash);
   await page.click('.mm-leaf a[href="#garage/truck~radiator"]');
   await page.waitForURL('**#garage/truck~radiator');
   await page.goBack();
   await page.waitForSelector('[data-mm-part=radiator]');
   const totals=await page.evaluate(()=>{
     const {models,systems,render}=Orientation;
     const all=systems.flatMap(s=>s.units.flatMap(u=>u.parts));
     const root=document.getElementById('root');
     const check=(ok,label)=>{if(!ok)throw Error(label)};
     const fit=path=>check(document.documentElement.scrollWidth<=innerWidth+1,'Переполнение '+path);
     const byId=new Map(all.map(p=>[p.id,p]));
     const btn=selector=>{const b=root.querySelector(selector);check(b,selector);b.click()};
     const key=/^[a-z0-9-]+$/;
     const unique=rows=>check(rows.every(o=>key.test(o.id))&&new Set(rows.map(r=>r.id)).size===rows.length,'Ключи');
     unique(models);unique(systems);unique(all);
     for(const s of systems){
       check(s.models.length&&s.models.every(id=>models.some(m=>m.id===id)),s.id);
       check(s.units.length>=2,s.id);
       for(const u of s.units){
         check(u.name&&u.description&&u.parts.length>=2,u.name);
         for(const p of u.parts){
           for(const field of ['name','en','where','purpose','fault','check']){
             check(typeof p[field]==='string'&&p[field].length>2&&!/undefined|заглушк[аи] для теста|TODO|NaN/.test(p[field]),p.id+' / '+field);
           }
         }
       }
     }
     const list=()=>[...root.querySelectorAll('.mm-option')].map(a=>a.hash.split('/')[1]);
     let routes=0;
     for(const m of models){
       render(root,'map~'+m.id);
       const branches=list();
       check(branches.length===systems.filter(s=>s.models.includes(m.id)).length&&branches.length>1,m.name);
       check(!branches.includes('map~trailer~diesel'),'Двигатель полуприцепа');
       for(const branch of branches){
         render(root,branch);fit(branch);
         for(const unit of list()){
           render(root,unit);fit(unit);
           for(const part of list()){
             render(root,part);fit(part);
             const p=byId.get(part.split('~').at(-1));
             check(root.querySelector('[data-mm-part]').dataset.mmPart===p.id,part);
             check([p.en,p.where,p.purpose,p.fault,p.check].every(s=>root.textContent.includes(s)),part);
             routes++;
           }
         }
       }
     }
     // Read the clue as a learner would. Resolve the supplied evidence against the catalog.
     const solve=(whichWrong=-1)=>{
       btn('[data-mm-quiz]');
       const clue=root.querySelector('.mm-fault p').textContent;
       const target=all.find(p=>p.fault===clue&&root.querySelector('.mm-clue').textContent.includes(p.where));
       check(target,clue);
       for(let stage=0;stage<2;stage++){
         const buttons=[...root.querySelectorAll('[data-mm-answer]')];
         const right=buttons.filter(b=>b.textContent.includes(stage?target.check:target.name));
         check(buttons.length===3&&right.length>=1,clue);
         const choice=buttons.find(b=>stage?b.textContent.trim()===target.check:b.querySelector('strong').textContent===target.name);
         check(choice,target.id);
         if(stage===whichWrong){buttons.find(b=>b!==choice).click();break}
         choice.click();
       }
       check(root.querySelector('[data-mm-next]')&&root.textContent.includes(target.check),clue);
       return target;
     };
     for(const i of [0,1]){
       render(root,'map~tractor~cooling');
       solve(i);
       check(!Lab.get('orientation',{}).found?.length,'Ошибочный ответ засчитан');
     }
     for(const s of systems){
       const n=s.units.flatMap(u=>u.parts).length;
       for(let i=0;i<n;i++){
         render(root,'map~'+s.models[0]+'~'+s.id);
         const target=solve();
         check(Lab.get('orientation',{}).found.includes(target.id),'Зачёт '+target.id);
       }
     }
     const {backup,parseBackup,restore}=backupTools,copy=backup();
     const known=copy.data.orientation;
     check(known.found.length===all.length,'Узнаны не все детали');
     restore({});restore(parseBackup(JSON.stringify(copy)).data);
     for(const data of [{found:['bogus'],passed:[]},{found:[],passed:['truck','truck']},{found:[],passed:['bogus']},{found:'',passed:[]},{found:[],passed:[],newKey:true}]){
       let blocked=false;
       try{restore({orientation:data})}catch{blocked=true}
       check(blocked&&Lab.get('orientation',{}).found.length===all.length,'Ложный зачёт из копии');
     }
     for(const path of ['map~unknown','map~tractor~__proto__','map~tractor~cooling~<div>~x','map~loader~brake~1~dryer']){
       render(root,path);check(!root.querySelector('[data-mm-part]'),path);
     }
     return {models:models.length,systems:systems.length,units:systems.flatMap(s=>s.units).length,parts:all.length,routes};
   });
   assert.deepEqual(totals,{models:15,systems:28,units:62,parts:140,routes:651});
   await page.reload({timeout:45000});
   assert.equal(await page.evaluate(()=>Lab.get('orientation',{}).found.length),140);
   assert.deepEqual(errors,[]);
   console.log('Карта узлов · пройдены все ветви, 140 двойных проверок, PDF, карточки, резервная копия и ошибки.',totals);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
