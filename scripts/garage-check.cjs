'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');

async function main(){
  const {page,browser,errors}=await open();
  try{
    page.setDefaultTimeout(8000);
    await page.evaluate(()=>Lab.route('garage','gearbox-3'));
    await page.locator('.ga-name').waitFor();
    assert.equal(await page.locator('.ga-name h2').textContent(),'Скользящая муфта');
    const press=key=>page.locator('[data-ga="'+key+'"]').first().click();
    await press('spin');
    assert.equal(await page.locator('.ga-art svg animateTransform').count(),2);
    await press('mode-1');
    assert.equal(await page.locator('.ga-art svg animateTransform').count(),0);
    assert.ok(await page.locator('[data-ga=spin]').isDisabled());
    await press('mode-2');
    assert.match(await page.locator('.ga-controls p').innerText(),/933/);
    await page.locator('#ga-machine').selectOption('hydraulic');
    await page.locator('.ga-name h2').getByText('Насос',{exact:true}).waitFor();
    const totals=await page.evaluate(()=>{
      const root=document.querySelector('#root');
      let total=0;
      const find=selector=>root.querySelector(selector);
      const check=(cond,msg)=>{if(!cond)throw Error(msg)};
      const click=act=>find('[data-ga="'+act+'"]').click();
      for(const m of garagePrint){
        renderGarage(root,m.id);
        check(m.svg.includes('<svg')&&!m.svg.includes('NaN')&&!m.svg.includes('undefined'),'SVG '+m.id);
        check(m.parts.length===root.querySelectorAll('.ga-pin').length,'Точки '+m.id);
        const modes=root.querySelectorAll('[data-ga^="mode-"]').length;
        for(let j=0;j<modes;j++){
          click('mode-'+j);
          check(find('.ga-controls p').textContent.length>15,'Описания состояний '+m.id);
        }
        for(const [i,p] of m.parts.entries()){
          click('point-'+i);
          check(find('.ga-name h2').textContent===p.ru,'Название '+p.ru);
          check(find('.ga-name [lang=en]').textContent===p.en,'Перевод '+p.en);
          const links=root.querySelectorAll('.ga-detail a[href^="#"]');
          for(const a of links){
            const [page,id]=a.hash.slice(1).split('/');
            check((page==='atlas'?atlasItems:lessons).some(item=>item.id===id),'Переход '+a.hash);
          }
        }
        // Wrong inputs and a second click on the same question cannot give credit.
        click('test');
        let target=m.parts.findIndex(p=>p.ru===find('.ga-prompt h2').textContent);
        const wrong=(target+1)%m.parts.length;
        const before=Lab.get('garage',{attempts:0,correct:0});
        click('point-'+wrong);click('point-'+target);
        const after=Lab.get('garage',{});
        check(before.correct===after.correct&&after.attempts===before.attempts+1,'Неверный ответ засчитан');
        click('read');
        click('test');
        const used=new Set();
        for(let j=0;j<m.parts.length;j++){
          const q=find('.ga-prompt h2').textContent;
          const i=m.parts.findIndex(p=>p.ru===q);
          check(!used.has(i)&&i>=0,'Повторён вопрос '+m.id);
          used.add(i);
          click('point-'+i);
          check(find('.learn-box.good'),'Нет зачёта '+m.id);
          click('next');
          total++;
        }
        check(!!find('.ga-result'),'Нет итогов '+m.id);
      }
      const stats=Lab.get('garage',{});
      check(validGarage(stats)&&stats.correct===total&&stats.passed.length===total,'Неполный зачёт');
      check(!validGarage({...stats,passed:['other']}),'Принята неверная точка');
      const data=backupTools.parseBackup(JSON.stringify(backupTools.backup())).data;
      check(data.garage.correct===total,'Резервная копия');
      return {models:garagePrint.length,total,attempts:stats.attempts};
    });
    assert.equal(totals.models,12);
    assert.equal(totals.total+totals.models,totals.attempts);
    await page.reload();
    assert.equal(await page.evaluate(()=>Lab.get('garage',{}).passed.length),totals.total);
    await page.setViewportSize({width:360,height:740});
    const issues=await page.evaluate(()=>{
      const issues=[];
      for(const m of garagePrint){
        renderGarage(document.querySelector('#root'),m.id);
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push(m.id);
        const list=[...document.querySelectorAll('.ga-pin')].map(b=>b.getBoundingClientRect());
        list.forEach((box,i)=>{
          if(box.left<0||box.right>innerWidth||list.slice(i+1).some(other=>box.right>other.left&&box.left<other.right&&box.top<other.bottom&&box.bottom>other.top))issues.push(m.id+' '+i);
        });
      }
      return issues;
    });
    assert.deepEqual(issues,[]);
    assert.deepEqual(errors,[]);
    console.log('Проверены гараж, точки на 12 схемах, режимы КПП, мобильная вёрстка и перенос прогресса.',totals);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
