'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
const packed=process.argv.includes('--packed');

async function main(){
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try {
  page.setDefaultTimeout(7000);
  const click=selector=>page.locator(selector).click();
  const read=()=>page.evaluate(()=>Career.state());
  const summary=()=>page.evaluate(()=>Career.summary());
  const go=detail=>page.evaluate(d=>new Promise(resolve=>{
    if(location.hash==='#career'+(d?'/'+d:'')){Lab.route('career',d);resolve()}
    else{addEventListener('hashchange',()=>resolve(),{once:true});Lab.route('career',d)}
  }),detail||'');
  const fit=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Переполнение по ширине · '+label);
  const first='[data-choice="0"]', wrong='[data-choice="1"]', next='[data-cr-next]';
  assert.deepEqual(errors,[]);
  await page.waitForSelector('[data-cr-start]');
  assert.ok(await page.locator('.nav-link:visible').count()<=5,'Длинное стартовое меню');
  for(const selector of ['#cr-free','#memo-open','.search-open'])assert.ok(await page.isVisible(selector),selector);
  const base=page.url().split('#')[0];
  // Both switches should work even on reopening the same file without a hash.
  await click('#cr-free');
  await page.waitForSelector('#cr-library');
  await page.goto(base);
  await page.reload();
  await page.waitForSelector('#cr-library');
  await click('#cr-guided');
  await page.waitForSelector('[data-cr-start]');
  await page.goto(base);
  await page.reload();
  await page.waitForSelector('[data-cr-start]');
  await page.setViewportSize({width:360,height:820});
  await fit('старт');
  // Search must remain available in guided mode, including emergency information.
  await click('.search-open');
  await page.fill('.ws-lookup .search-box','греется правое переднее колесо');
  await page.locator('.search-items button[data-section="guide"]').first().click();
  await page.waitForURL('**#guide/hub-hot');
  await click('#cr-return');
  await page.waitForSelector('[data-cr-start]');
  assert.ok(await page.isHidden('#cr-library'));
  const before={l02:{passed:true,tried:1,retained:0,due:Date.now()+86400000}};
  await page.evaluate(old=>Lab.set('lessons',old),before);
  const jobs=await page.evaluate(()=>{
    if(new Set(Career.jobs.map(j=>j.id)).size!==12)throw Error('Повтор задания');
    for(const j of Career.jobs){
      if(!lessons.some(l=>l.id===j.id)||!careerArt(j.id)||!j.reward[3].startsWith('#'))throw Error('Материалы '+j.id);
      const contexts=[j.practice,j.trial,j.recall];
      if(new Set(contexts.map(c=>c.q)).size!==3)throw Error('Одинаковые ситуации '+j.id);
      for(const c of contexts){
        if(c.options.length!==3||new Set(c.options).size!==3||c.why.length!==3||!c.why.every(t=>t.trim()))throw Error('Неполный разбор '+j.id);
      }
    }
    return Career.jobs;
  });
  // Never award equipment or open a trial merely by following a link.
  for(const detail of ['earned','challenge','review','replay-intro-0']){
    await go(detail);
    assert.deepEqual(await read(),{jobs:[],bays:0,active:null},detail);
    assert.equal(await page.locator('.ct-bench').count(),0);
  }
  await go();
  await click('#root [data-collection]');
  assert.equal(await page.locator('#overlay [data-tool]').count(),jobs.length);
  await click('#overlay [data-tool="11"]');
  assert.equal(await page.locator('#overlay [data-rehearse]').count(),0);
  await page.keyboard.press('Escape');
  await page.locator('#overlay [data-choice]').first().waitFor({state:'detached'});
  await click('[data-cr-start]');
  await click(wrong);
  const failure=await read();
  assert.ok(failure.active.help&&!failure.jobs.length);
  await page.reload();
  assert.deepEqual(await read(),failure);
  await click(next);
  await click(first);
  await click(next);
  await click(first);
  await click(next);
  await click('[data-word="0"]');
  const draft=await read();
  assert.deepEqual(draft.active.words,[0]);
  assert.equal(draft.active.step,2);
  await fit('фраза');
  await page.reload();
  assert.deepEqual(await read(),draft);
  assert.ok(await page.isDisabled('[data-cr-submit]'));
  await click('[data-word="1"]');
  await click('[data-remove="1"]');
  assert.deepEqual(await read(),draft);
  for(let k=jobs[0].words.length-1;k>0;k--)await click('[data-word="'+k+'"]');
  await click('[data-cr-submit]');
  assert.deepEqual(await read(),draft,'После ошибки сохраняется верное начало фразы');
  assert.ok((await page.innerText('.cr-tips')).includes(jobs[0].words[1]));
  const day=86400000,now=Date.now();
  const setTime=t=>page.evaluate(v=>{Date.now=()=>v},t);
  await setTime(now);
  for(let i=1;i<jobs[0].words.length;i++)await click('[data-word="'+i+'"]');
  await click('[data-cr-submit]');
  await page.waitForURL('**#career/earned');
  const won=await read();
  assert.deepEqual(won.jobs,[{id:jobs[0].id,due:now+600000,level:0,reviews:0}]);
  await fit('награда');
  await go('earned');
  await go();
  await click('#root [data-tool="0"]');
  assert.equal(await page.getAttribute('#overlay .cr-tool a','href'),jobs[0].reward[3]);
  await click('[data-rehearse]');
  await click('#overlay '+first);
  await page.keyboard.press('Escape');
  await page.locator('#overlay [data-choice]').first().waitFor({state:'detached'});
  await go('review');
  assert.deepEqual(await read(),won);
  assert.equal(await page.locator(first).count(),0);
  for(const [n,t] of [now+600000,now+600000+day].entries()){
    await go();
    assert.equal(await page.locator('[data-cr-review]').count(),0);
    await setTime(t);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await click('[data-cr-review]');
    await page.waitForSelector(first);
    const q=n?jobs[0].trial.q:jobs[0].recall.q;
    assert.ok((await page.innerText('#root')).includes(q),'Отдельная ситуация для повтора');
    await click(first);
    const passed=await read();
    assert.deepEqual(passed.jobs,[{id:jobs[0].id,due:t+day*(n?3:1),level:n+1,reviews:n+1}]);
    assert.equal((await summary()).remembered,n);
    await go('review');
    assert.deepEqual(await read(),passed);
    assert.equal(await page.locator(first).count(),0);
  }

  // scripts/trials-check.cjs checks the actual tasks. Here exercise the
  // boundary between completing each task and unlocking its next chapter.
  await page.evaluate(()=>{
    CareerTrials.render=(root,n,pass)=>{
      const btn=document.createElement('button');
      btn.id='qa-trial-'+n;btn.textContent='Завершить';btn.onclick=pass;
      root.replaceChildren(btn);
    };
  });
  for(let i=1;i<jobs.length;i++){
    await go('job');
    await page.waitForSelector(first);
    await page.evaluate(j=>{
      const press=sel=>{
        const b=document.querySelector('#root '+sel);
        if(!b||b.disabled||!b.getClientRects().length)throw Error('Нет действия '+sel+' в '+j.id);
        b.click();
        if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Переполнение '+sel+' в '+j.id);
      };
      if(['l07','l24','l49'].includes(j.id)){
        press('[data-lab-button]');
        const fig=document.querySelector('.cr-lab');
        if(j.id==='l07'&&!fig.textContent.includes('85 мм'))throw Error('Миллиметры');
        if(j.id==='l24'&&fig.querySelectorAll('.cr-gear')[1].style.transform!=='rotate(-45deg)')throw Error('Передаточное число');
        if(j.id==='l49'&&!fig.textContent.includes('наполняется B'))throw Error('Распределитель');
        press('[data-lab-button]');
      }
      for(const q of [j.practice,j.trial]){
        if(!document.querySelector('#root').innerText.includes(q.q))throw Error('Перепутаны вопросы '+j.id);
        press('[data-choice="0"]');
        press('[data-cr-next]');
      }
      for(let k=0;k<j.words.length;k++)press('[data-word="'+k+'"]');
      press('[data-cr-submit]');
    },jobs[i]);
    await page.waitForURL('**#career/earned');
    const record=await read();
    assert.equal(record.jobs.length,i+1);
    assert.equal(record.jobs[i].id,jobs[i].id);
    assert.equal(record.jobs[i].level,1);
    assert.equal(record.active,null);
    assert.equal(record.bays,Math.floor(i/3));
    if((i+1)%3)continue;
    await go('job');
    assert.deepEqual(await read(),record,'Пропуск испытания');
    await go('challenge');
    await click('#qa-trial-'+record.bays);
    assert.equal((await read()).bays,record.bays+1);
    await go('challenge');
    assert.equal(await page.locator('[id^="qa-trial-"]').count(),0,'Повторный зачёт испытания');
    const unlocked=await read();
    await go('replay-intro-'+record.bays);
    await click('#qa-trial-'+record.bays);
    assert.deepEqual(await read(),unlocked,'Разминка изменила вводную карьеру');
  }
  await go();
  await page.waitForSelector('.cp-hero');
  await fit('продолжение');
  assert.deepEqual(await summary(),{won:12,bays:4,remembered:1,due:0});
  assert.deepEqual(await page.evaluate(()=>Lab.get('lessons',{})),before,'Карьера влияет на зачёты уроков');
  const coverage=await page.evaluate(()=>{
    const {all,next,count}=Career.path();
    const course=all.filter(step=>step.href.startsWith('#course/'));
    return {
      ids:course.map(step=>step.href.slice(8)).sort(),lessons:lessons.map(l=>l.id).sort(),
      extra:all.length-course.length,next:next.href,count
    };
  });
  assert.deepEqual(coverage.ids,coverage.lessons,'Не все уроки есть в продолжении карьеры');
  assert.equal(coverage.extra,56);
  assert.equal(coverage.count,1);
  assert.equal(coverage.next,'#course/l01');
  // Keep playing through the transition from the introductory jobs.
  await click('[data-cr-start]');
  await click(first);
  await click(next);
  await click(first);
  await click(first);
  await click(next);
  const length=await page.evaluate(()=>Campaign.next(Campaign.state()).words.length);
  for(let i=0;i<length;i++)await click('[data-word="'+i+'"]');
  await click('[data-cr-submit]');
  await page.waitForURL('**#career/receipt');
  assert.equal(await page.evaluate(()=>Campaign.next(Campaign.state()).id),'course/l03');
  assert.equal(await page.evaluate(()=>Career.path().count),2);
  const saved=await read();
  await page.evaluate(()=>{
    const json=JSON.stringify(backupTools.backup());
    for(const bad of [
      s=>{s.jobs[1].id=s.jobs[0].id},s=>{s.bays=5},s=>{s.jobs.length=2},
      s=>{s.jobs[0].due=-1},s=>{s.jobs[1].level=5}
    ]){
      const copy=JSON.parse(json);bad(copy.data.career);
      let rejected=false;
      try{backupTools.parseBackup(JSON.stringify(copy))}catch{rejected=true}
      if(!rejected)throw Error('Повреждённая карьера принята');
    }
    const old=JSON.parse(json);delete old.data.career;delete old.data.campaign;
    backupTools.restore(backupTools.parseBackup(JSON.stringify(old)).data);
    if(Career.summary().won||!Lab.get('lessons',{}).l02?.passed)throw Error('Перенос прежней версии');
    backupTools.restore(backupTools.parseBackup(json).data);
  });
  await page.reload();
  assert.deepEqual(await read(),saved);
  assert.deepEqual(errors,[]);
  console.log('Карьера · меню, 12 заявок, фразы, 4 перехода между главами, повторения, перенос прогресса и предыдущая версия.');
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
