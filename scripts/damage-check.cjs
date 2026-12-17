'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');

async function main(){
  const {page:p,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:820}});
  try{
    p.setDefaultTimeout(9000);
    const fit=async where=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Переполнение на 360 px · '+where);
    const state=()=>p.evaluate(()=>Lab.get('damage',{seen:[],results:{}}));
    const gallery=async()=>{
      await p.evaluate(()=>Lab.route('damage'));
      await p.waitForSelector('#dm-start');
      await fit('атлас');
    };
    await gallery();
    // The print view eagerly decodes the entire atlas, including lazy thumbnails
    // below the fold. Test the visible marker coordinates in print CSS too.
    await p.emulateMedia({media:'print'});
    const ids=await p.evaluate(async packed=>{
      const album=await Damage.preparePrint();
      try{
        const sheets=[...album.querySelectorAll('.dm-sheet')];
        if(sheets.length!==damageAtlas.length)throw Error('Incomplete print album');
        const sources=new Set();
        return sheets.map((sheet,i)=>{
          const c=damageAtlas[i],img=sheet.querySelector('img'),credit=sheet.querySelector('.dm-credit');
          const check=(v,msg)=>{if(!v)throw Error(c.id+' · '+msg)};
          check(img.naturalWidth>0&&img.naturalHeight>0&&img.getAttribute('src')===c.src,'unreadable photo');
          check(!sources.has(c.src),'duplicate photo');sources.add(c.src);
          if(packed)check(/^data:image\/jpeg;base64,\/9j\//.test(c.src),'missing embedded JPEG');
          check(c.author&&c.license&&credit.textContent.includes(c.author)&&credit.textContent.includes(c.license),'attribution');
          const links=[...credit.querySelectorAll('a')].map(a=>a.getAttribute('href'));
          check(links.includes(c.source)&&new URL(c.source).hostname==='commons.wikimedia.org','source URL');
          if(c.licenseUrl)check(links.includes(c.licenseUrl),'licence URL');
          const [x,y,w,h]=c.area;
          check(c.area.every(Number.isFinite)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,'invalid marker');
          const rect=img.getBoundingClientRect(),mark=sheet.querySelector('.dm-bound').getBoundingClientRect();
          const actual=[mark.x-rect.x,mark.y-rect.y,mark.width,mark.height];
          check(mark.width>0&&mark.height>0&&actual.every((n,j)=>Math.abs(n-c.area[j]*(j%2?rect.height:rect.width)/100)<2),'misaligned marker');
          check(sheet.scrollHeight<=sheet.clientHeight+2&&sheet.scrollWidth<=sheet.clientWidth+2,'print overflow');
          check(c.other.length>=2&&new Set([c.defect,...c.other]).size===c.other.length+1,'duplicate sign');
          check(c.tests.length>=3&&new Set(c.tests).size===c.tests.length,'duplicate check');
          check(c.question?.endsWith('?')&&c.reasons?.length===c.tests.length-1&&c.reasons.every(r=>r.length>=40),'missing explanations');
          return c.id;
        });
      }finally{album.remove()}
    },packed);
    await p.emulateMedia({media:'screen'});
    const images=fs.readdirSync(path.join(__dirname,'..','images')).filter(name=>/^damage-.*\.jpg$/.test(name));
    assert.ok(ids.length>=5);
    assert.deepEqual(ids.map(id=>'damage-'+id+'.jpg').sort(),images.sort(),'Not all photos have lessons');
    assert.equal(await p.locator('.dm-tile').count(),ids.length);
    for(const group of ['motor','mech','road']){
      await p.click('[data-dm-group="'+group+'"]');
      const n=ids.filter(id=>id.startsWith(group+'-')).length;
      assert.ok(n>0);
      assert.equal(await p.locator('.dm-tile').count(),n);
    }
    await p.click('[data-dm-group=all]');
    await p.fill('#dm-query',await p.evaluate(()=>damageAtlas[0].en));
    await p.click('[data-try="'+ids[0]+'"]');
    await p.waitForSelector('#dm-try');
    await fit('фотография');
    assert.ok(await p.isVisible('.dm-credit a'));
    assert.ok(await p.isVisible('.dm-bound'));
    await p.click('[data-dm-toggle]');
    assert.ok(await p.isHidden('.dm-bound'));
    await p.click('[data-dm-toggle]');
    assert.ok(await p.isVisible('.dm-bound'));
    await p.click('[data-dm-zoom]');
    await p.click('dialog [data-plus]');
    assert.equal(await p.innerText('dialog output'),'200 %');
    await p.click('dialog [data-fit]');
    assert.equal(await p.innerText('dialog output'),'100 %');
    await p.keyboard.press('Escape');

    // Match by text rather than button index. Both the photos and the
    // alternatives are shuffled. No grade until the second answer.
    async function answer(sign,check,mark=false){
      await p.waitForSelector('.dm-options');
      await p.locator('.dm-frame img').evaluate(img=>img.decode());
      await fit('выбор признака');
      if(mark)await p.click('.dm-frame img');
      return p.evaluate(({sign,check,mark})=>{
        const root=document.querySelector('#root'),q=s=>root.querySelector(s);
        const c=damageAtlas.find(x=>x.src===q('.dm-frame img').getAttribute('src'));
        const results=()=>JSON.stringify(Lab.get('damage',{}).results);
        const before=results();
        function choose(text){
          if(q('.dm-bound,.dm-credit a,.dm-verdict'))throw Error('Early feedback '+c.id);
          if(text===null)return q('[data-unsure]').click();
          const btn=[...root.querySelectorAll('[data-option]')].find(b=>b.lastChild.textContent.trim()===text.trim());
          if(!btn)throw Error('Missing choice '+c.id);
          btn.click();
        }
        choose(sign===null?null:sign?c.defect:c.other[0]);
        if(results()!==before)throw Error('Premature grade '+c.id);
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Check overflow '+c.id);
        if(q('.dm-task h2').textContent!==c.question)throw Error('Wrong question '+c.id);
        choose(check===null?null:c.tests[check?0:1]);
        if(q('.dm-reason')?.textContent!==(check===false?c.reasons[0]:undefined))throw Error('Wrong explanation '+c.id);
        if(!q('.dm-bound')||!q('.dm-credit a')||!!q('.dm-pin')!==mark)throw Error('Missing annotation '+c.id);
        const verdict=[...root.querySelectorAll('.dm-verdict')].map(el=>el.classList.contains('right'));
        if(verdict.length!==2||verdict[0]!==!!sign||verdict[1]!==!!check)throw Error('Wrong verdict '+c.id);
        return c.id;
      },{sign,check,mark});
    }
    const next=async()=>{
      await fit('разбор');
      await p.locator('[data-dm-next]').first().click();
    };
    const practice=await state();
    assert.deepEqual(practice.seen,[ids[0]]);
    await p.click('#dm-try');
    assert.equal(await answer(true,true,true),ids[0]);
    await next();
    assert.deepEqual(await state(),practice);
    await gallery();
    const now=await p.evaluate(()=>{const time=Date.now();Date.now=()=>time;return time});
    await p.click('#dm-start');
    const wrong=new Set(),shown=new Set();
    for(const [sign,check,last] of [[false,true,'sign'],[true,false,'check'],[null,null,'both'],[true,true,'ok'],[true,true,'ok']]){
      const id=await answer(sign,check);
      assert.ok(!shown.has(id));shown.add(id);
      const win=Number(last==='ok');
      if(!win)wrong.add(id);
      assert.deepEqual((await state()).results[id],{tries:1,wins:win,streak:win,last,due:now+(win?86400000:600000)});
      await next();
    }
    assert.match(await p.innerText('.dm-results h2'),/2 из 5/);
    assert.equal(await p.locator('.dm-result').count(),5);
    await fit('итог');
    await gallery();
    const saved=await state();
    const copy=await p.evaluate(()=>JSON.stringify(backupTools.backup()));
    assert.deepEqual(JSON.parse(copy).data.damage,saved);
    assert.ok(await p.evaluate(text=>{
      const bad=JSON.parse(text);Object.values(bad.data.damage.results)[0].wins=99;
      try{backupTools.parseBackup(JSON.stringify(bad));return false}catch{return true}
    },copy),'impossible score accepted');
    await p.evaluate(()=>backupTools.restore({}));
    await p.reload();
    assert.deepEqual(await state(),{seen:[],results:{}});
    await p.evaluate(text=>backupTools.restore(backupTools.parseBackup(text).data),copy);
    await p.reload();
    assert.deepEqual(await state(),saved);
    assert.deepEqual(await p.evaluate(()=>Damage.summary()),{passed:2,missed:3,due:0});
    await p.evaluate(time=>{Date.now=()=>time},now+600000);
    await p.click('[data-dm-group=due]');
    assert.equal(await p.locator('.dm-tile').count(),3);
    await p.click('#dm-repeat');
    while(wrong.size){
      const id=await answer(true,true);
      assert.ok(wrong.delete(id),'Unexpected repeat '+id);
      assert.deepEqual((await state()).results[id],{tries:2,wins:1,streak:1,last:'ok',due:now+600000+86400000});
      await next();
    }
    assert.match(await p.innerText('.dm-results h2'),/3 из 3/);
    assert.deepEqual(await p.evaluate(()=>Damage.summary()),{passed:5,missed:0,due:0});
    // One overdue item. Plan should start directly with a blind exercise.
    const dueId=ids[0];
    await p.evaluate(({time,dueId})=>{
      const results=Object.fromEntries(damageAtlas.map(c=>[c.id,{tries:1,wins:1,last:'ok',streak:1,due:c.id===dueId?time:time+86400000}]));
      Lab.set('damage',{results,seen:[]});
      Lab.route('damage','review');
    },{time:now+600000,dueId});
    assert.equal(await answer(true,true),dueId);
    assert.equal((await state()).results[dueId].due,now+600000+3*86400000);
    await next();
    assert.match(await p.innerText('.dm-results h2'),/1 из 1/);
    await gallery();
    await p.click('#dm-start');
    const early=await answer(true,true);
    assert.equal((await state()).results[early].due,now+600000+86400000);
    assert.equal((await state()).results[early].streak,1);
    for(const id of ids){
      await p.evaluate(id=>Lab.route('damage',id),id);
      await p.waitForFunction(id=>document.querySelector('.dm-frame img')?.getAttribute('src')===damageAtlas.find(c=>c.id===id).src,id);
      await p.locator('.dm-frame img').evaluate(img=>img.decode());
      await fit(id);
      assert.ok(await p.evaluate(()=>{
        const r=document.querySelector('.dm-frame img').getBoundingClientRect();
        const m=document.querySelector('.dm-bound').getBoundingClientRect();
        return m.width>0&&m.height>0&&m.left>=r.left-1&&m.right<=r.right+1&&m.top>=r.top-1&&m.bottom<=r.bottom+1;
      }),'Рамка выходит за пределы фото · '+id);
    }
    assert.deepEqual(errors,[]);
    console.log('Дефектовка. Проверены '+ids.length+' фото, рамки, авторство, печать, 5 заданий, повтор 3 ошибок и перенос через JSON.');
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
