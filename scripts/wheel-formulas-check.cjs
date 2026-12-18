'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');

async function main(){
  const packed=process.argv.includes('--packed');
  const {browser,page,errors}=await open(packed?'mechanic-lab.html':'index.html');
  try{
    page.setDefaultTimeout(8000);
    const route=async id=>{
      await page.evaluate(id=>Lab.route('garage','wheels'+(id?'~'+id:'')),id);
      await page.locator(`.wf [data-wf="${id||'6x4'}"][aria-pressed=true]`).waitFor();
    };
    const click=key=>page.locator(`.wf [data-wf="${key}"]`).click();
    await route();
    const expected=[
      ['4×2','SD',6],['6×2','SDT',8],['6×4','SDD',10],['8×4','SSDD',12]
    ];
    const copies=await page.evaluate(()=>WheelFormulas.print().map(({name,svg,description})=>{
      const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
      if(doc.querySelector('parsererror')||!doc.querySelector('svg')||description.length<60)throw Error('Некорректная схема для печати');
      return [name,[...doc.querySelectorAll('[data-wf-role]')].map(g=>g.dataset.wfRole).join(''),doc.querySelectorAll('[data-wf-tyre]').length];
    }));
    assert.deepEqual(copies,expected);
    for(const [formula] of expected)await route(formula.replace('×','x'));
    assert.equal(await page.locator('.wf-fleet button').count(),4);
    for(const width of [1280,360]){
      await page.setViewportSize({width,height:770});
      await page.evaluate(expected=>{
        const names={S:'Steer axle',D:'Drive axle',P:'Pusher axle',T:'Tag axle'};
        const check=(condition,m)=>{if(!condition)throw Error(m)};
        const get=key=>document.querySelector(`.wf [data-wf="${key}"]`);
        const press=key=>get(key).click();
        for(const [formula,roles,tires] of [...expected,['6×2','SPD',8]]){
          press(formula.replace('×','x'));
          if(roles==='SPD')press('pusher');
          const axles=document.querySelectorAll('.wf-diagram [data-wf-role]');
          check([...axles].map(g=>g.dataset.wfRole).join('')===roles,'Набор осей '+roles);
          check(document.querySelectorAll('.wf-diagram [data-wf-tyre]').length===tires,'Число шин '+roles);
          check([...document.querySelectorAll('.wf-count b')].map(b=>b.innerText).join('×')===formula,'Формула '+formula);
          let right=0;
          for(const [i,type] of [...roles].entries()){
            const key='axis-'+i;
            press(key);
            const bounds=get(key).getBoundingClientRect();
            check(bounds.left>=right&&bounds.right<=innerWidth&&bounds.width>=40,'Кнопки выбора оси '+roles);
            right=bounds.right;
            check(get(key).getAttribute('aria-pressed')==='true','Выбор оси');
            check(document.querySelector('.wf-pick [lang=en]').textContent===names[type],'Перевод '+type);
          }
          press('path');
          check(document.querySelector('.wf-flow')&&document.querySelector('.wf-route').innerText.includes('№'+(roles.indexOf('D')+1)),'Путь тяги '+roles);
          if(roles==='SDT'||roles==='SPD'){
            const lift=document.querySelector('.wf-lift');
            lift.open=true;
            const pos=roles==='SDT'?3:2;
            check(lift.innerText.includes('№'+pos),'Номер подъёмной оси');
            const elevations=[...lift.querySelectorAll('svg')].map(svg=>[...svg.querySelectorAll('g')].map(g=>g.transform.baseVal[0].matrix.f));
            check(elevations[0].every(y=>y===48)&&elevations[1].every((y,i)=>i+1===pos?y<48:y===48),'Схема подъёмной оси');
          }
          check(document.documentElement.scrollWidth<=innerWidth,'Вёрстка '+roles);
          press('path');
          check(!document.querySelector('.wf-flow'),'Скрытие пути тяги');
        }
        press('tag');
        check(document.querySelector('.wf-pick [lang=en]').textContent==='Tag axle','Повторный выбор задней оси');
      },expected);
    }
    await click('start');
    await click('back');
    assert.equal(await page.locator('.wf-quiz').count(),0);
    const pass=()=>page.evaluate(()=>Lab.get('orientation',{passed:[]}).passed.includes('wheels'));
    const round=async wrong=>{
      await click('start');
      const types=new Set();
      for(let n=0;n<6;n++){
        const q=await page.locator('.wf-answers h3').innerText();
        const roles=await page.locator('.wf-quiz [data-wf-role]').evaluateAll(gs=>gs.map(g=>g.dataset.wfRole).join(''));
        const answer=q.includes('от среднего')?'Короткий кардан':
          q.includes('шин')?'10 шин':q.includes('поднялась')?'6×2':
          q.includes('Which axle')?'Вторую':roles==='SPD'?'6×2':roles==='SSDD'?'8×4':null;
        assert.ok(answer,q);
        types.add(q+roles);
        const choices=await page.locator('.wf-options button').allTextContents();
        assert.equal(new Set(choices).size,choices.length);
        assert.ok(choices.includes(answer),q);
        const miss=n===0&&wrong;
        await click('answer-'+choices.findIndex(c=>(c===answer)!==miss));
        assert.equal(await page.locator('.wf-options [data-state=correct]').textContent(),answer);
        assert.equal(await page.locator('.wf-options [data-state=wrong]').count(),Number(miss));
        assert.equal(await page.locator('.wf-options button:enabled').count(),0);
        assert.ok((await page.locator('.wf [role=status] p').innerText()).length>=40);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
        assert.equal(await pass(),false,'Досрочный зачёт');
        await click('next');
      }
      assert.equal(types.size,6,'Повторено задание');
      assert.equal(await page.locator('.wf-result h2').textContent(),`Верно ${wrong?5:6} из 6`);
      assert.equal(await pass(),!wrong);
    };
    await round(true);
    await round(false);
    await page.reload({timeout:30000});
    await page.locator('[data-mm-tab=wheels] .mm-tick').waitFor();
    assert.ok(await pass());
    await page.locator('.wf-detail a[href="#course/truck02"]').click();
    await page.getByRole('heading',{name:'Оси, мосты и колёсная формула',exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('Колёсные формулы · 4 схемы, оба варианта 6×2, оси и путь тяги, 6 заданий, зачёт, печать и экран 360 px.');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
