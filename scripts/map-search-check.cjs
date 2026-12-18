'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');

async function main(){
 const {page,browser,errors}=await open(process.argv.includes('--packed')?'mechanic-lab.html':'index.html',
   {viewport:{width:360,height:760}});
 try{
   page.setDefaultTimeout(6000);
   const counts=await page.evaluate(()=>{
     const {models,systems}=Orientation;
     const routes=q=>findTerms.find([],q,Infinity,Orientation).map(row=>row[3]);
     let parts=0,checks=0;
     const expect=(query,link)=>{
       const paths=routes(query);
       const count=paths.filter(x=>x===link).length;
       if(count!==1)throw Error([query,link,'совпадений '+count,paths.slice(0,3)].join(' · '));
       checks++;
     };
     for(const m of models){
       expect(m.name,'map~'+m.id);
       expect(m.en,'map~'+m.id);
     }
     for(const s of systems){
       const prefix='map~'+s.models[0]+'~'+s.id;
       expect(s.name,prefix);
       s.units.forEach((u,i)=>{
         const branch=prefix+'~'+i;
         expect(u.name,branch);
         for(const p of u.parts){
           parts++;
           for(const q of [p.name,p.en,p.fault])expect(q,branch+'~'+p.id);
           for(const id of s.models){
             const m=models.find(item=>item.id===id);
             const dest=['map',id,s.id,i,p.id].join('~');
             expect(m.name+' '+p.name,dest);
             expect(m.en+' '+p.en,dest);
           }
         }
       });
     }
     if(routes('радиатор').filter(p=>p.endsWith('~radiator')).length!==1)
       throw Error('Копии одной детали по числу машин');
     if(routes('радиатор полуприцепа').some(p=>p.endsWith('~radiator')))
       throw Error('Чужой двигатель в полуприцепе');
     if(!routes('опорный каток асфальтоукладчика')[0]?.startsWith('map~paver~tracks~'))
       throw Error('Опорный каток принят за машину');
     const drum=routes('барабан не крутится');
     if(!drum[0]?.endsWith('~mixerdrive')||drum.some(p=>p.endsWith('~mixerblade')))
       throw Error('Потеряно отрицание в жалобе на барабан');
     for(const formula of ['4x2','6x2','6x4','8x4']){
       for(const sep of ['x','×','х'])expect(formula.replace('x',sep),'wheels~'+formula);
     }
     return {models:models.length,parts,checks};
   });
   assert.equal(counts.models,15);
   assert.ok(counts.parts>=100);
   const input=page.locator('.ws-lookup .search-box');
   const first=page.locator('[data-section=map]').first();
   const scope=page.locator('[data-scope=map]');
   await page.locator('.search-open').first().click();
   await input.fill('миксер');
   assert.match(await first.innerText(),/Автобетоносмеситель/);
   await first.click();
   await page.waitForURL(/#garage\/map~mixer$/);
   await page.locator('.mm-trail').waitFor();
   await page.evaluate(()=>openWorkshopSearch('','map'));
   assert.equal(await scope.getAttribute('aria-pressed'),'true');
   for(const [query,title] of [
     ['автокран','Автокран'],['cold planer','Дорожная фреза'],['рециклер','Ресайклер'],
     ['backhoe','Экскаватор-погрузчик'],['telehandler','Телескопический погрузчик'],
     ['тягач снизу','Схема тягача'],['6х2','Колёсная формула 6×2'],
     ['турбина','Турбокомпрессор'],['интеркулер','Охладитель наддувочного воздуха'],
     ['нет вибрации на катке','Гидромотор вибратора'],['вода в ресивере','Осушитель воздуха'],
     ['опора автокрана проседает','Выносная опора']
   ]){
     await input.fill(query);
     assert.equal(await first.locator('strong').innerText(),title,query);
   }
   await input.fill('вентилятор на экскаваторе-погрузчике');
   assert.match(await first.innerText(),/Экскаватор-погрузчик/);
   await input.fill('радиатор самосвала');
   assert.match(await first.innerText(),/Самосвал/);
   assert.ok(await page.evaluate(()=>{
     const d=document.querySelector('#overlay');return d.scrollWidth<=d.clientWidth+1;
   }),'Переполнение фильтра на телефоне');
   await input.press('Enter');
   await page.locator('[data-mm-part=radiator]').waitFor();
   assert.match(page.url(),/#garage\/map~dump~cooling~\d+~radiator$/);
   await page.evaluate(()=>openWorkshopSearch('на тягаче не растёт давление воздуха'));
   assert.match(await page.innerText('.ws-warning'),/движение запрещено/);
   assert.equal(await page.locator('.search-items button').first().getAttribute('data-section'),'workshop');
   assert.deepEqual(errors,[]);
   console.log('Поиск по карте · '+counts.models+' машин, '+counts.parts+' деталей, '+counts.checks+' проверок ссылок, 360 px, офлайн.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
