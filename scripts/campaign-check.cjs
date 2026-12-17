'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');

async function main(){
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:840}});
 try{
  page.setDefaultTimeout(8000);
  const state=()=>page.evaluate(()=>Campaign.state());
  const go=detail=>page.evaluate(d=>new Promise(resolve=>{
    if(location.hash==='#career'+(d?'/'+d:'')){Lab.route('career',d);resolve()}
    else{addEventListener('hashchange',()=>resolve(),{once:true});Lab.route('career',d)}
  }),detail||'');
  const click=q=>page.locator('#root '+q).click();
  const day=86400000,now=Date.now();
  const setTime=time=>page.evaluate(t=>{Date.now=()=>t},time);
  await setTime(now);
  assert.deepEqual(errors,[]);
  // A 3.5 save may contain native credit both here and in a much later chapter.
  const baseline=await page.evaluate(()=>{
    const day=86400000;
    const career={bays:4,active:null,jobs:Career.jobs.map(j=>({id:j.id,level:1,reviews:0,due:Date.now()+day}))};
    Lab.set('career',career);
    const original=backupTools.backup();
    delete original.data.campaign;
    const old=structuredClone(original);
    old.data.lessons={l01:{passed:true,tried:1,retained:0,due:Date.now()+day},l60:{passed:true,tried:1,retained:0,due:Date.now()+day}};
    backupTools.restore(backupTools.parseBackup(JSON.stringify(old)).data);
    return original.data;
  });
  await go();
  const imported=await state();
  assert.deepEqual(imported.cards,{'course/l01':{legacy:true},'course/l60':{legacy:true}});
  assert.equal(await page.evaluate(()=>Campaign.next(Campaign.state()).id),'course/l02');
  assert.deepEqual(await page.evaluate(()=>Campaign.due(Campaign.state())),[]);
  assert.equal(await page.evaluate(()=>Campaign.claim(0)),false);
  await page.evaluate(data=>backupTools.restore(data),baseline);
  await go();
  const empty={active:null,cleared:0,cards:{},last:null};
  assert.deepEqual(await state(),empty);
  await click('[data-map]');
  assert.equal(await page.locator('#overlay .cp-chapter').count(),20);
  assert.equal(await page.locator('#overlay .cp-chapter[inert]').count(),19);
  await page.locator('#overlay [data-job="course/l02"]').click();
  assert.equal(await page.locator('#overlay [data-redo]').count(),0);
  await page.keyboard.press('Escape');
  assert.deepEqual(await state(),empty);
  const totals=await page.evaluate(()=>{
    const all=Campaign.chapters.flatMap(c=>c.jobs);
    for(const [i,j] of all.entries()){
      if(j.number!==13+i||!j.words.length||!j.ru||!j.hint||Campaign.index.get(j.id)!==j)throw Error('Нет данных заявки '+j.id);
      for(const q of [j.practice,j.trial,j.recall]){
        if(!q.q||!q.why||q.options.length!==3||new Set(q.options).size!==3)throw Error('Вопросы заявки '+j.id);
      }
    }
    return [Campaign.chapters.length,all.length,new Set(all.map(j=>j.id)).size,all.filter(j=>j.lesson).length];
  });
  assert.deepEqual(totals,[20,163,163,107]);
  for(const detail of ['final','prize','receipt','recall','replay-0','replay-19']){
    await go(detail);
    assert.deepEqual(await state(),empty);
    assert.equal(await page.locator('#root .cf-stage').count(),0);
  }
  // Resume a failed first decision, then reload during radio transmission.
  await go('mission');
  await click('[data-choice="1"]');
  const failed=await state();
  assert.ok(failed.active.help&&failed.active.id==='course/l01'&&!failed.last);
  await page.reload();
  await setTime(now);
  assert.deepEqual(await state(),failed);
  await click('[data-cr-next]');
  await click('[data-choice="0"]');
  await click('[data-cr-next]');
  await click('[data-choice="1"]');
  assert.equal(await page.evaluate(()=>Lab.get('lessons',{}).l01?.tried),undefined);
  await click('[data-choice="0"]');
  assert.equal(await page.evaluate(()=>Lab.get('lessons',{}).l01?.passed),false);
  await click('[data-cr-next]');
  assert.equal((await state()).active.phase,'test');
  await click('[data-choice="0"]');
  await click('[data-choice="0"]');
  await click('[data-cr-next]');
  assert.equal(await page.evaluate(()=>Lab.get('lessons',{}).l01?.passed),true);
  await click('[data-word="0"]');
  const draft=await state();
  assert.equal(draft.active.phase,'radio');
  assert.deepEqual(draft.active.words,[0]);
  assert.deepEqual(draft.cards,{});
  await page.reload();
  await setTime(now);
  assert.deepEqual(await state(),draft);
  assert.ok(await page.isDisabled('[data-cr-submit]'));
  await page.evaluate(()=>{
    const count=document.querySelectorAll('#root [data-word]').length;
    for(let i=count-1;i>=1;i--)document.querySelector('#root [data-word="'+i+'"]').click();
    document.querySelector('#root [data-cr-submit]').click();
    if(Campaign.state().last||!document.querySelector('#root .cr-tips').textContent)throw Error('Неверная фраза принята');
    for(let i=Campaign.state().active.words.length;i<count;i++)document.querySelector('#root [data-word="'+i+'"]').click();
    document.querySelector('#root [data-cr-submit]').click();
  });
  await page.waitForURL('**#career/receipt');
  const first='course/l01';
  const card=async()=> (await state()).cards[first];
  assert.deepEqual(await card(),{level:0,reviews:0,due:now+600000});
  await go('recall');
  assert.equal(await page.locator('#root [data-choice]').count(),0);
  await setTime(now+600000);await go('recall');await click('[data-choice="1"]');
  assert.deepEqual(await card(),{level:0,reviews:1,due:now+1200000});
  const retry=now+1200000;
  for(const [i,t] of [retry,retry+day].entries()){
    await setTime(t);await go('recall');await click('[data-choice="0"]');
    assert.deepEqual(await card(),{level:i+1,reviews:i+2,due:t+day*(i?3:1)});
    await go('recall');
    assert.equal(await page.locator('#root [data-choice]').count(),0);
  }
  // Click through all remaining jobs and all real finals. The native modules
  // have separate suites. Here verify the station gate without writing scores.
  await go();
  const counts=await page.evaluate(async()=>{
    const tally={jobs:1,lessons:1,stations:0,finals:0,rounds:0};
    let where='Маршрут';
    const check=(value,msg)=>{if(!value)throw Error(where+' · '+msg)};
    const el=q=>document.querySelector('#root '+q);
    const visible=b=>b&&!b.disabled&&!!b.getClientRects().length;
    const press=q=>{const b=el(q);check(visible(b),'Кнопка '+q);b.click()};
    const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'Переполнение 360 px');
    function change(dest,action){
      return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>{removeEventListener('hashchange',done);reject(Error(where+' · нет перехода в '+dest))},6000);
        function done(){
          clearTimeout(timer);
          if(location.hash!=='#career'+(dest?'/'+dest:''))reject(Error(where+' · неверный переход '+location.hash));
          else resolve();
        }
        addEventListener('hashchange',done,{once:true});
        action();
      });
    }
    const advance=dest=>change(dest,()=>press('[data-cr-start]'));
    async function station(j){
      const box=el('.cp-station');
      check(box&&box.innerText.trim().length>0,'Пустая станция '+j.id);
      check(!Campaign.nativePassed(j),'Открытие станции дало зачёт');
      check(!visible(el('[data-station-next]')),'Доступна передача без зачёта');
      const native=Campaign.nativePassed;
      try{
        Campaign.nativePassed=()=>true;
        dispatchEvent(new CustomEvent('mlprogress',{detail:'test'}));
        const end=performance.now()+3000;
        while(!visible(el('[data-station-next]'))&&performance.now()<end)await new Promise(resolve=>requestAnimationFrame(resolve));
        press('[data-station-next]');
      }finally{
        Campaign.nativePassed=native;
      }
      check(!Campaign.nativePassed(j),'Ложный балл родного тренажёра');
    }
    const answer=i=>press('[data-choice="'+i+'"]');
    for(const [n,c] of Campaign.chapters.entries()){
      for(const j of c.jobs){
        if(j.id==='course/l01')continue;
        where=j.id;
        const before=Campaign.state();
        check(Campaign.next(before)?.id===j.id&&before.cleared===n,'Пропущена заявка');
        check(!Campaign.readyForFinal(before)&&!Campaign.claim(n),'Преждевременный доступ к финалу');
        await advance('mission');
        check(Campaign.state().active?.id===j.id,'Не открылась нужная заявка');
        check(el('[data-choice]')&&document.querySelector('#root').innerText.includes(j.practice.q),'Нет вопроса мастера');
        if(j.lesson){
          el('.cp-lesson').open=true;
          if(atlasItems.some(part=>part.id===figureFor(j.lesson)))check(el('.cp-lesson figure svg'),'Нет схемы из атласа');
        }
        fit();
        answer(0);press('[data-cr-next]');
        if(j.lesson){
          answer(0);answer(0);press('[data-cr-next]');
          check(Campaign.nativePassed(j),'Урок не зачтён');
          tally.lessons++;
        }else{
          await station(j);tally.stations++;
        }
        const a=Campaign.state();
        check(a.active.phase==='radio'&&!Campaign.hasBadge(a,j),'Преждевременный зачёт');
        check(el('[data-cr-submit]').disabled,'Доступно пустое сообщение');
        for(let k=0;k<j.words.length;k++)press('[data-word="'+k+'"]');
        fit();
        await change('receipt',()=>press('[data-cr-submit]'));
        const after=Campaign.state();
        check(!after.active&&after.last===j.id&&Campaign.valid(after),'Не закрылась заявка');
        check(after.cards[j.id]?.level===1&&after.cards[j.id].due===Date.now()+86400000,'Срок повторения');
        check(Object.keys(after.cards).length===++tally.jobs,'Лишняя награда');
        fit();
      }
      where=c.title;
      check(Campaign.readyForFinal(Campaign.state()),'Не открылся финал');
      await advance('final');
      const rounds=c.final.rounds;
      for(const [i,r] of rounds.entries()){
        check(el('.cf-stage h3')?.textContent===r.q,'Не тот раунд '+i);
        check(Campaign.state().cleared===n,'Досрочное открытие главы');
        if(r.type==='measure')el('.cf-value').value=String(r.answer).replace('.',',');
        else{
          const indices=r.type==='order'?r.items.map((_,k)=>k):r.type==='evidence'?r.correct:[0];
          for(const k of indices)press('[data-cf-option="'+k+'"]');
        }
        press('.cf-check');
        check(el('.cf-right')?.textContent.includes(r.why),'Нет разбора '+i);
        fit();tally.rounds++;
        if(i===rounds.length-1)await change('prize',()=>press('.cf-finish'));
        else press('.cf-next');
      }
      check(Campaign.state().cleared===n+1&&!Campaign.claim(n),'Повторный зачёт главы');
      check(el('h1')?.textContent===c.tool[0],'Не тот предмет за завершение главы');
      fit();tally.finals++;
      await change('',()=>press('[data-cr-next]'));
      fit();
    }
    return tally;
  });
  assert.equal(counts.jobs,163);assert.equal(counts.lessons,107);assert.equal(counts.stations,56);
  assert.equal(counts.finals,20);assert.ok(counts.rounds>=40);
  await page.waitForSelector('.cp-complete');
  assert.deepEqual(await page.evaluate(()=>Campaign.summary()),{cleared:20,won:163,total:163,remembered:1});
  const saved=await state();
  await page.evaluate(()=>{
    const json=JSON.stringify(backupTools.backup());
    for(const bad of [
      s=>s.cleared=21,s=>delete s.cards['course/l01'],s=>s.cards.ghost={legacy:true},
      s=>s.cards['course/l01'].due=-1,s=>s.last='missing',
      s=>s.active={id:'course/l01',phase:'radio',help:false,pick:null,answers:[],words:[0,0]}
    ]){
      const copy=JSON.parse(json);bad(copy.data.campaign);
      let failed=false;
      try{backupTools.parseBackup(JSON.stringify(copy))}catch{failed=true}
      if(!failed)throw Error('Принята повреждённая копия '+bad);
    }
    backupTools.restore({});
    if(Campaign.summary().won)throw Error('Сохранилась старая кампания');
    backupTools.restore(backupTools.parseBackup(json).data);
  });
  await page.reload();
  await page.waitForSelector('.cp-complete');
  assert.deepEqual(await state(),saved);
  await click('[data-shelf]');
  assert.equal(await page.locator('#overlay .cp-tools [data-tool].earned').count(),20);
  await page.locator('#overlay [data-switch]').click();
  assert.equal(await page.locator('#overlay .cp-chapter [data-job]').count(),163);
  await page.locator('#overlay .cp-chapter summary').first().click();
  await page.locator('#overlay [data-job="course/l01"]').click();
  await page.locator('#overlay [data-redo]').click();
  await page.waitForURL('**#career/mission');
  const replayDraft=await state();
  await go();
  await click('[data-shelf]');
  await page.locator('#overlay .cp-tools [data-tool="0"]').click();
  await page.locator('#overlay [data-trial]').click();
  await page.waitForURL('**#career/replay-0');
  await page.evaluate(()=>{
    const press=q=>document.querySelector('#root '+q).click();
    const rounds=Campaign.chapters[0].final.rounds;
    for(const [i,r] of rounds.entries()){
      if(r.type==='measure')document.querySelector('.cf-value').value=r.answer;
      else for(const k of r.type==='order'?r.items.map((_,k)=>k):r.type==='evidence'?r.correct:[0])press('[data-cf-option="'+k+'"]');
      press('.cf-check');
      press(i===rounds.length-1?'.cf-finish':'.cf-next');
    }
  });
  await page.waitForSelector('.cr-win');
  assert.deepEqual(await state(),replayDraft,'Повтор финала изменил награды или начатую заявку');
  await go('mission');
  await click('[data-abort]');
  await page.waitForSelector('.cp-complete');
  assert.deepEqual(await state(),saved,'Выход из повторной тренировки изменил награды');
  assert.deepEqual(errors,[]);
  console.log('Карьера целиком · заявки, переходы станций, финалы, повторения и перенос',counts);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
