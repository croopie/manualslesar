'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
async function main(){
 const {page:p,browser,errors}=await open('index.html');
 try{
  p.setDefaultTimeout(6000);
  await p.setViewportSize({width:360,height:800});
  await p.evaluate(()=>Lab.route('workshop','filter'));
  await p.locator('[data-check="1"]').click();
  await p.locator('[data-tool="1"]').click();
  await p.fill('#dx-serial','8194');
  await p.click('.dx-transcribe button');
  assert.ok(await p.isVisible('.dx-transcribe .dx-bad'));
  await p.fill('#dx-serial','5000');
  await p.click('.dx-transcribe button');
  assert.ok(await p.isVisible('.dx-transcribe .dx-confirm'));
  await p.evaluate(()=>Lab.route('workshop','fluid'));
  await p.locator('[data-check="4"]').click();
  await p.locator('[data-tool="4"]').click();
  assert.equal(await p.locator('.dx-figure svg').count(),1);
  await p.locator('[data-act=list]').click();
  await p.locator('[data-start=exam]').click();
  await p.locator('[data-exam-start=transmission]').waitFor();
  // Фиксируем генератор на время старта. Дальше работаем с показаниями из интерфейса.
  const result=await p.evaluate(()=>{
    const root=document.querySelector('#root');
    const $=q=>{const el=root.querySelector(q);if(!el)throw Error(q);return el};
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    const run=()=>Lab.get('exam',null);
    const proofs={transmission:['023','023','01'],mechanics:['01','01','012'],engine:['012','0123','012'],hydraulics:['01','01','012']};
    let total=0;
    for(const [topic,sets] of Object.entries(proofs)){
      for(const [i,set] of [...sets,sets[0]].entries()){
        // Exercise a successful repair, another fault, missing data, then
        // a deliberately wrong answer without coupling the two grades.
        const seeds={transmission:[1,600,1113,3],mechanics:[2,600,1117,5],engine:[2,600,1142,5],hydraulics:[2,600,1117,5]};
        const seed=seeds[topic][i];
        const random=Math.random;
        try{
          Math.random=()=>seed/4294967296;
          $('[data-exam-start="'+topic+'"]').click();
        } finally{Math.random=random}
        const opened=run().current;
        check(opened.seed===seed,'seed');
        check(validExam(run())&&opened.first.stage==='pick'&&!root.querySelector('#dx-exam,[data-exam-read]'),'early access to answers');
        const firstCheck=[0,1,0,2][i],reason=[0,0,1,2][i];
        $('#dx-first input[name=check][value="'+firstCheck+'"]').click();
        check(validExam(run()),'partial first step');
        $('#dx-first input[name=reason][value="'+reason+'"]').click();
        check(document.documentElement.scrollWidth<=innerWidth+1,'first choice overflow '+topic);
        $('#dx-first button[type=submit]').click();
        const feedback=run();
        check(feedback.current.first.stage==='feedback'&&validExam(feedback),'feedback invalid');
        check(feedback.attempts===total&&feedback.first[topic].attempts===i+1&&feedback.first[topic].passed===1,'first score '+topic);
        check(root.querySelectorAll('.dx-first-error').length===Number(firstCheck!==0)+Number(reason!==0),'wrong explanation');
        check(document.documentElement.scrollWidth<=innerWidth+1,'first feedback overflow '+topic);
        $('[data-first-next]').click();
        check(run().current.seen.length>0&&run().current.proof.length===0&&validExam(run()),'first evidence must be selected manually');
        const raw={};
        for(let j=0;j<5;j++){
          root.querySelector('[data-exam-read="'+j+'"]')?.click();
          const el=$('[data-exam-proof="'+j+'"]');
          if(set.includes(j))el.click();
          raw[j]=[...el.closest('.dx-reading').querySelector('p').textContent.matchAll(/\d+(?:,\d+)?/g)].map(a=>Number(a[0].replace(',','.')));
        }
        const num=$('#dx-number');
        const answer={transmission:raw[0][0]-raw[0][1],mechanics:raw[1][0]-raw[0][0],engine:raw[1][0]-raw[2][0],hydraulics:raw[0][0]-raw[1][0]}[topic];
        num.value=(i===3?-1:answer).toFixed(2).replace('.',',');
        num.dispatchEvent(new Event('input',{bubbles:true}));
        for(const key of ['cause','action'])$('input[name="'+key+'"][value="'+(i%3)+'"]').click();
        if(i===3){
          $('#dx-exam button[type=submit]').click();
          check(!run().current.closed,'invalid input accepted');
          num.value='999';num.dispatchEvent(new Event('input',{bubbles:true}));
        }
        check(document.documentElement.scrollWidth<=innerWidth+1,'overflow '+topic);
        $('#dx-exam button[type=submit]').click();
        const r=run();total++;
        check(r.current.closed&&r.attempts===total&&r.byTopic[topic].passed===Math.min(i+1,3),topic+' '+i+' '+$('.dx-results').innerText);
        check(!!validExam(r),'JSON invalid');
        const language=$('.dx-english');
        check(language&&language.querySelector('details:not([open])'),'английский в разборе');
        language.querySelector('summary').click();
        check(language.querySelector('details [lang=en]').textContent.length>35,'нет отчёта к случаю');
        check(!root.querySelector('#dx-exam'),'exam still open');
        check(document.documentElement.scrollWidth<=innerWidth+1,'overflow on report '+topic);
        const note=language.querySelector('textarea');
        note.value='I checked the readings.';
        $('[data-control-jump]').click();
        check(document.activeElement.id==='dx-after','control jump');
        const readings=$('#dx-after table').innerText;
        check($('#dx-after .dx-warning').innerText.includes('вымышлены'),'missing safety note');
        if(i===2)check(({mechanics:/не записано/,engine:/не указана/,transmission:/отсутствует/,hydraulics:/без груза/})[topic].test(readings),'missing evidence '+topic);
        if(i===1&&topic==='mechanics')check(['49,95','50,20','0,12'].every(x=>readings.includes(x)),'secondary issue measurements');
        const decision=i===3?(topic==='transmission'?0:1):i;
        $('#dx-control [name=decision][value="'+decision+'"]').click();
        check(validExam(run())&&!run().current.control.done,'partial control');
        $('#dx-control [name=reason][value="'+(i===3&&topic!=='transmission'?2:0)+'"]').click();
        $('#dx-control button[type=submit]').click();
        const completed=run();
        check(completed.current.control.done&&validExam(completed),'control completion '+topic);
        check(completed.control[topic].attempts===i+1&&completed.control[topic].passed===Math.min(i+1,3),'post-repair score '+topic+' '+i);
        check(completed.attempts===r.attempts&&completed.passed===r.passed&&JSON.stringify(r.first)===JSON.stringify(completed.first),'other scores changed');
        check(!root.querySelector('#dx-control')&&$('#dx-control-review').innerText.includes('Что дальше'),'missing control review');
        check($('#dx-control-review').textContent.includes(i===3?'без балла':'зачтено'),'control review outcome');
        if(i===1&&topic==='mechanics')check($('#dx-control-review').innerText.includes('0,25 мм'),'gap calculation');
        check(note.isConnected&&note.value==='I checked the readings.','lost English report');
        check(document.documentElement.scrollWidth<=innerWidth+1,'overflow on control review '+topic);
      }
    }
    const invalid=run();invalid.current.seen=[7];
    check(!validExam(invalid),'unexpected index');
    const badFirst=run();badFirst.current.first.check=3;
    check(!validExam(badFirst),'unknown first choice');
    const badScore=run();badScore.first.engine.passed=5;
    check(!validExam(badScore),'impossible first score');
    const badControl=run();badControl.current.control.reason=9;
    check(!validExam(badControl),'invalid control option');
    const badCount=run();badCount.control.engine.attempts++;
    check(!validExam(badCount),'more controls than attempts');
    const legacy=run();delete legacy.current.control;delete legacy.control;
    check(validExam(legacy),'3.3 exam invalid');
    delete legacy.current.first;delete legacy.first;
    check(validExam(legacy),'legacy result');
    return run();
  });
  assert.equal(result.attempts,16);assert.equal(result.passed,12);
  await p.reload();
  assert.equal(await p.locator('.dx-results .dx-bad').count(),1);
  assert.equal(await p.locator('#dx-control-review').count(),1);
  assert.equal(await p.locator('#dx-control').count(),0);
  assert.match(await p.locator('[data-control-meter]').innerText(),/После ремонта · 12 из 16/);
  await p.click('[data-exam-start=engine]');
  await p.check('#dx-first [name=check][value="0"]');
  await p.reload();
  assert.ok(await p.isChecked('#dx-first [name=check][value="0"]'));
  await p.check('#dx-first [name=reason][value="0"]');
  await p.click('#dx-first button[type=submit]');
  await p.reload();
  assert.ok(await p.isVisible('[data-first-next]'));
  assert.deepEqual(await p.evaluate(()=>Lab.get('exam',null).first.engine),{attempts:5,passed:2});
  assert.ok(await p.evaluate(()=>{
    const copy=backupTools.parseBackup(JSON.stringify(backupTools.backup()));
    return copy.data.exam.current.first.stage==='feedback'&&copy.data.exam.first.engine.passed===2;
  }));
  await p.click('[data-first-next]');
  await p.click('[data-exam-proof="0"]');
  await p.fill('#dx-number','1,9');
  const draft=await p.evaluate(()=>Lab.get('exam',null));
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>Lab.get('exam',null)),draft);
  assert.equal(await p.inputValue('#dx-number'),'1,9');
  assert.ok(await p.isChecked('[data-exam-proof="0"]'));
  await p.click('[data-exam-skip]');
  await p.click('[data-exam-confirm]');
  assert.equal(await p.evaluate(()=>Lab.get('exam',null).attempts),17);
  await p.check('#dx-control [name=decision][value="1"]');
  const before=await p.locator('#dx-after table').innerText();
  await p.reload();
  assert.ok(await p.isChecked('#dx-control [name=decision][value="1"]'));
  assert.equal(await p.locator('#dx-after table').innerText(),before);
  await p.click('[data-control-skip]');
  const copy=await p.evaluate(()=>backupTools.parseBackup(JSON.stringify(backupTools.backup())));
  assert.deepEqual(copy.data.exam.control.engine,{attempts:5,passed:3});
  assert.equal(copy.data.exam.current.control.decision,null);
  assert.equal(copy.data.exam.attempts,17);
  await p.click('[data-exam-start=engine]');
  await p.click('[data-first-skip]');
  assert.ok(await p.evaluate(()=>validExam(Lab.get('exam',null))));
  assert.match(await p.locator('.dx-bar .dx-meter').first().innerText(),/Первая проверка · 5 из 18/);
  assert.deepEqual(await p.evaluate(()=>Lab.get('exam',null).first.engine),{attempts:6,passed:2});
  await p.click('[data-first-next]');
  assert.equal(await p.locator('[data-exam-read]').count(),5);
  // A draft started in the previous version must resume at the worksheet.
  await p.evaluate(old=>{delete old.current.first;delete old.first;Lab.set('exam',old)},draft);
  await p.reload();
  assert.equal(await p.inputValue('#dx-number'),'1,9');
  assert.ok(await p.evaluate(()=>validExam(Lab.get('exam',null))));
  assert.deepEqual(errors,[]);
  console.log('Проверены первая проверка в 4 темах, 12 вариантов диагноза и 12 исходов после ремонта, раздельная оценка, пропуск, табличка и черновики.');
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
