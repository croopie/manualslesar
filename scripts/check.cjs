'use strict';
// Test the standalone build with every dependency served from local bytes.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {open}=require('./browser.cjs');
async function main(){
 const {page:p,browser,errors}=await open('mechanic-lab.html',{acceptDownloads:true});
 try {
  p.setDefaultTimeout(10000);
  const go=async section=>{
    await p.evaluate(key=>Lab.route(key),section);
    await p.waitForFunction(key=>document.querySelector('.nav-link.active')?.dataset.key===key,section);
  };
  const click=selector=>p.locator(selector).first().click();
  const download=async selector=>{
    const [file]=await Promise.all([p.waitForEvent('download'),click(selector)]);
    return fs.readFileSync(await file.path());
  };
  const check=await p.evaluate(async ()=>{
    const photos=[...atlasItems.filter(p=>p.photo),...extraPhotos.map(photo=>({photo}))];
    await Promise.all(photos.map(async p=>{
      if(!p.photo.src.startsWith('data:image/jpeg;base64,'))throw Error('External image '+p.id);
      const im=new Image(); im.src=p.photo.src; await im.decode();
    }));
    return [
      lessons.length,lessons.flatMap(l=>l.quiz).length,atlasItems.length,photos.length,
      mathTopics.flatMap(t=>t.tasks).length,handbook.length,vocabulary.length,
      new Set(vocabulary.map(v=>v.en.toLowerCase().trim())).size,englishPrint.dialogs.length,
      englishPrint.reports.length,document.querySelectorAll('script[src],link[rel=stylesheet]').length
    ];
  });
  assert.deepEqual(check,[107,214,28,19,230,217,872,872,12,8,0]);
  const sections=await p.locator('a.nav-link').evaluateAll(links=>links.map(a=>a.dataset.key));
  assert.equal(sections.length,17);
  for(const width of [360,768,1280]){
    await p.setViewportSize({width,height:900});
    for(const key of sections){
      await go(key);
      if(key==='shift')await p.locator('#sh-search').waitFor();
      if(key==="journal")await p.locator("#jr-query").waitFor();
      assert.ok(await p.evaluate(()=>document.querySelector('#root').innerText.trim().length>40),key);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' overflows at '+width);
    }
  }
  await go('dashboard');
  await click('button[data-detail=l01]');
  await click('#test-lesson');
  async function solve(){
    await p.locator('.lesson-quiz').waitFor();
    await p.evaluate(()=>{
      for(const el of document.querySelectorAll('.lesson-quiz fieldset')){
        const question=lessons[0].quiz.find(q=>el.querySelector('legend').textContent.endsWith(q.q));
        el.querySelector('input[value="'+question.correct+'"]').click();
      }
    });
    await click('#score');
  }
  await solve();
  await p.evaluate(()=>{
    const records=Lab.get('lessons',{});
    if(!records.l01.passed)throw Error('Lesson was not marked complete');
    records.l01.due=Date.now()-100;
    Lab.set('lessons',records);
  });
  await go('dashboard');
  await click('[data-detail="review-l01"]');
  await solve();
  assert.equal(await p.evaluate(()=>Lab.get('lessons',{}).l01.retained),1);
  for(const id of ['l37','hyd01']){
    await p.evaluate(id=>Lab.route('course',id),id);
    await p.waitForFunction(id=>location.hash==='#course/'+id&&document.querySelector('h1')?.textContent===lessons.find(l=>l.id===id).title,id);
    const states=new Set();
    for(let n=0;n<3;n++){
      await click('.circuit [data-state="'+n+'"]');
      states.add(await p.locator('.circuit [role=status]').innerText());
      assert.equal(await p.locator('.circuit [aria-pressed=true]').count(),1);
    }
    assert.equal(states.size,3);
  }
  await go('hydraulics');
  const cases=[['flow','20',0],['diameter','100',1],['flow','30',2],['relief','180',1]];
  for(const [i,[name,value,answer]] of cases.entries()){
    await click('[data-exp="'+i+'"]');
    await click('#hyd-prepare');
    assert.ok(await p.locator('#hyd-choice').isHidden());
    await p.locator('#h-'+name).fill(value);
    if(!i){
      await click('#hyd-choice [data-a="1"]');
      assert.deepEqual(await p.evaluate(()=>Lab.get('hydraulics',[])),[]);
      await click('#hyd-prepare');
      await p.locator('#h-'+name).fill(value);
    }
    await click('#hyd-choice [data-a="'+answer+'"]');
    assert.ok(await p.locator('#hyd-fb .good').isVisible());
  }
  await click('[data-exp="4"]');
  await click('#hyd-prepare');
  await click('#hyd-run');
  await p.locator('#hyd-choice').waitFor();
  await click('#hyd-reset');
  assert.ok(await p.locator('#hyd-choice').isHidden());
  await click('#hyd-run');
  await click('#hyd-choice [data-a="0"]');
  assert.deepEqual(await p.evaluate(()=>Lab.get('hydraulics',[])),[0,1,2,3,4]);
  await go('library');
  const readings=await p.evaluate(()=>window.readings.map(r=>r.answer));
  for(const [i,n] of readings.entries()){
    await click('[data-reading="'+i+'"]');
    await p.locator('#read-answer').fill(String(n).replace('.',','));
    await click('#lib-content form button');
    assert.ok(await p.locator('#read-fb .good').isVisible());
  }
  const pdf=await download('a[href="manual.pdf"]');
  assert.ok(pdf.equals(fs.readFileSync(path.resolve(__dirname,'../manual.pdf'))),'PDF differs');
  const [tab]=await Promise.all([p.context().waitForEvent('page'),click('a[href="manual.html"]')]);
  await tab.waitForLoadState();
  assert.equal(await tab.locator('.sheet').count(),312);
  await tab.close();
  await go('progress');
  assert.equal(await p.locator('.evidence button').count(),22);
  await click('.study-time summary');
  await p.locator('#study-pace').selectOption({label:'60'});
  assert.match(await p.locator('#pace-result').innerText(),/47–94/);
  await click('.skill-item summary');
  await p.locator('[data-note="0"]').fill('Проверка переноса');
  const backup=await download('#export-progress');
  const initial=JSON.parse(backup.toString('utf8'));
  assert.equal(initial.data.readings.length,4);
  assert.ok(initial.data.times.hydraulics>=5000);
  const input=p.locator('#import-progress');
  await input.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await p.locator('#backup-info').getByText(/не прошёл/).waitFor();
  assert.equal(await p.locator('#restore-data').count(),0);
  await p.evaluate(()=>backupTools.restore({}));
  await input.setInputFiles({name:'copy.json',mimeType:'application/json',buffer:backup});
  await Promise.all([p.waitForEvent('load'),click('#restore-data')]);
  assert.deepEqual(await p.evaluate(()=>Lab.snapshot()),initial.data);
  assert.deepEqual(errors,[]);
  console.log('Проверены автономные файлы, 17 разделов на трёх экранах, повторение, 5 опытов, 4 фрагмента, экспорт и восстановление.');
 } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
