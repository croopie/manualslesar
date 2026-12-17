'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const dir=path.resolve(__dirname,'..','images');
const packed=process.argv.includes('--packed');
async function main(){
 const seen=new Set();
 const files=fs.readdirSync(dir).filter(name=>name.endsWith('.jpg')).sort((a,b)=>Number(a.startsWith('pro-'))-Number(b.startsWith('pro-')));
 let count=0,bytes=0;
 for(const file of files){
   const data=fs.readFileSync(path.join(dir,file));
   const hash=crypto.createHash('sha256').update(data).digest('hex');
   if(file.startsWith('pro-')){
     assert.ok(!seen.has(hash),'Duplicate photo '+file);
     bytes+=data.length;count++;
   }
   seen.add(hash);
 }
 assert.ok(bytes<=12*1024*1024);
 assert.equal(count,86,'31 исходный снимок и 55 новых в версии 3.8');
 const credits=fs.readFileSync(path.resolve(dir,'../PRO-PHOTOS.md'),'utf8');
 const sources=new Set();
 for(const file of ['PHOTO-CREDITS.md','PRO-PHOTOS.md']){
   const md=fs.readFileSync(path.resolve(dir,'..',file),'utf8');
   for(const [,url] of md.matchAll(/wiki\/File:([^>\n]+?\.jpe?g)(?=[>)])/ig)){
     const key=decodeURIComponent(url).toLowerCase().replaceAll(' ','_');
     assert.ok(!sources.has(key),'Повтор исходного снимка '+url);sources.add(key);
   }
 }
 assert.equal(sources.size,106,'Первоначальный атлас и практикум');
 for(const file of files.filter(name=>name.startsWith('pro-')))assert.ok(credits.includes('[images/'+file+']('),'Нет атрибуции '+file);
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
   await page.evaluate(async ({packed,count})=>{
    if(!window.ProModules?.photo)throw Error('Photo module missing');
    const all=window.proPhotoBank.flatMap(t=>t.shots);
    if(new Set(proPhotoBank.map(t=>t.id)).size!==17)throw Error('Нет 17 разных групп');
    for(const k of ['id','source','src','sign']){
      if(new Set(all.map(x=>x[k])).size!==count)throw Error('Duplicate or absent '+k);
    }
    for(const shot of all){
      if(shot.alternatives.length!==2||new Set([shot.sign,...shot.alternatives]).size!==3||shot.check===shot.wrong)throw Error('Варианты '+shot.id);
      if(!shot.author||!shot.license||!shot.licenseUrl.startsWith('https://')||!shot.source.startsWith('https://commons.wikimedia.org/wiki/File:'))throw Error('Credit '+shot.id);
      if(packed!==shot.src.startsWith('data:image/jpeg;base64,'))throw Error('Offline photo '+shot.id);
      if(!shot.zones.length||shot.zones.some(([a,b,c,d])=>!(a>=0&&a<c&&c<=100&&b>=0&&b<d&&d<=100)))throw Error('Zone '+shot.id);
      const img=new Image();img.src=shot.src;await img.decode();
      if(!img.naturalWidth)throw Error('Empty '+shot.id);
    }
   },{packed,count});
   for(const width of [360,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(async ()=>{
      const root=document.querySelector('#root');
      const e=window.ProModules.photo;
      function check(ok,detail){if(!ok)throw Error(detail)}
      const el=sel=>root.querySelector(sel);
      const click=action=>el('[data-act="'+action+'"]').click();
      const pick=text=>[...root.querySelectorAll('.pp-pick')].find(x=>x.textContent===text).click();
      const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'Overflow '+innerWidth);
      const pin=async(x,y)=>{
        await el('.pp-image img').decode();
        const image=el('.pp-image'),r=image.getBoundingClientRect();
        image.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*x/100,clientY:r.top+r.height*y/100}));
      };
      for(const [i,{id,shots}] of proPhotoBank.entries()){
        let draft={id,queue:[],step:3},won=0,hints=0;
        const mount=()=>e.render(root,i,{
          draft:structuredClone(draft),save(s){check(JSON.stringify(s).length<=8192,'Large draft');draft=structuredClone(s)},
          hint(){hints++},finish(note){check(note.length>10,'Empty note');won++}
        });
        const current=()=>shots[draft.queue[0]];
        check(shots.length>=3&&shots.length<=8&&e.tasks[i].id===id,'Task '+id);
        mount();
        if(i===0){
          const start=current();
          [...root.querySelectorAll('.pp-pick')].find(b=>b.textContent!==start.sign).click();
          check(draft.failed&&draft.step===3&&hints===1,'Wrong sign');
          click('next');check(draft.queue.length===shots.length&&shots[draft.queue.at(-1)]===start,'Retry');
          pick(current().sign);await el('.pp-image img').decode();click('zoom');
          const key=key=>el('.pp-image').dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}));
          key('Enter');for(let j=0;j<23;j++)key('ArrowLeft');
          check(draft.pin[0]===4&&draft.pin[1]===50,'Клавиатурная метка');
          check(el('.pp-view').scrollLeft<el('.pp-view').clientWidth*.1,'Метка за кадром');
          click('zoom');await pin(0,0);click('locate');
          check(draft.failed,'Wrong pin');click('next');
          click('hint');check(draft.help,'Hint');mount();
          check(draft.help&&!!el('.pp-tip'),'Hint resume');
          pick(current().sign);
          const [a,b,c,d]=current().zones[0];await pin((a+c)/2,(b+d)/2);
          click('locate');pick(current().check);click('next');
          check(!won&&draft.queue.length===shots.length,'Credited a hint');
        }
        for(let k=0;k<shots.length;k++){
          const t=current();
          check(!won&&draft.step===0&&draft.queue.length===shots.length-k,'Early win');fit();
          const choices=[...root.querySelectorAll('.pp-pick')].map(b=>b.textContent);
          check(choices.length===3&&t.alternatives.every(x=>choices.includes(x)),'Чужие варианты ответа '+t.id);
          pick(t.sign);check(el('[data-act="locate"]').disabled,'Missing pin');
          const [a,b,c,d]=t.zones[0];
          click('zoom');await pin((a+c)/2,(b+d)/2);
          mount();check(!!draft.pin&&!el('[data-act="locate"]').disabled,'Resume pin');
          click('locate');check(draft.step===2,'Wrong target '+t.id);fit();
          pick(t.check);check(!draft.failed&&draft.step===3&&!won,'Wrong control '+t.id);fit();
          click('next');
        }
        check(won===1,'Missing pass '+id);
      }
    });
   }
   assert.deepEqual(errors,[]);
   console.log('Photos OK',count,bytes,'bytes',packed?'packed':'index');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
