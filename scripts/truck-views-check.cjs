'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
async function main(){
  const packed=process.argv.includes('--packed');
  const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
  try{
    page.setDefaultTimeout(8000);
    await page.evaluate(()=>Lab.route('garage','truck'));
    await page.locator('.tv-truck').waitFor();
    const print=await page.evaluate(()=>TruckViews.print());
    assert.equal(print.length,3);
    assert.equal(new Set(print.map(v=>v.svg)).size,3);
    for(const view of print){
      assert.equal(view.parts.length,12);
      assert.equal(view.svg.match(/<text /g).length,12);
      assert.doesNotMatch(view.svg,/undefined|NaN|<script/);
      assert.deepEqual(view.parts,print[0].parts);
      assert(view.parts.every((p,i)=>p.number===i+1&&p.where&&p.name&&p.en&&p.purpose));
    }
    const routes=await page.evaluate(()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const find=s=>document.querySelector('.tv-truck '+s);
      const list=s=>[...document.querySelectorAll('.tv-truck '+s)];
      const parts=TruckViews.print()[0].parts;
      const routes=new Map();
      for(const [i,part] of parts.entries()){
        list('.tv-pin')[i].click();
        const id=find('.tv-pin[aria-pressed="true"]').dataset.tvId;
        const link=find('.tv-notes a').hash;
        routes.set(id,link);
        for(const key of ['top','bottom','side']){
          find('[data-tv-view="'+key+'"]').click();
          check(find('.tv-notes h3').textContent===part.name,'Неверный узел '+key);
          check(find('.tv-notes [lang=en]').textContent===part.en,'Перевод '+id);
          check(find('.tv-notes').textContent.includes(part.purpose),'Описание '+id);
          check(find('.tv-pin[aria-pressed="true"]').dataset.tvId===id,'Потерян выбор '+id);
          check(find('.tv-index [aria-pressed="true"]').dataset.tvId===id,'Список '+id);
          check(list('[data-tv-piece="'+id+'"]').length===1,'Узел на разрезе '+key+' '+id);
          check(find('select').value===id,'Список на мобильном '+id);
          check(find('.tv-notes a').hash===link,'Переход '+id);
        }
      }
      return Array.from(routes.entries());
    });
    assert.equal(routes.length,12);
    assert.deepEqual(await page.evaluate(()=>TruckViews.partIds),routes.map(([id])=>id));
    // Use a fixed deck only in this test. Check that a mistake locks the question,
    // changing views cannot replace the answer and a fresh round can be passed.
    const trial=await page.evaluate(()=>{
      const notes=()=>document.querySelector('.tv-notes');
      const click=s=>document.querySelector(s).click();
      const pin=id=>click('.tv-pin[data-tv-id="'+id+'"]');
      const passed=()=>Lab.get('orientation',{passed:[]}).passed.includes('truck');
      const next=()=>click('[data-tv-next]');
      const scores=[passed()],random=Math.random;
      try{
        Math.random=()=>.99999;
        click('[data-tv-start]');
        if(document.querySelector('.tv-index,.tv-select,.tv-clue,.tv-pin[aria-pressed="true"]'))throw Error('Подсказка во время задания');
        pin('prop');
        click('[data-tv-view="bottom"]');
        pin('radiator');
        if(!notes().querySelector('.tv-feedback')||notes().querySelector('.tv-hit'))throw Error('Ошибка не зафиксирована');
        next();pin('block');next();pin('inputshaft');
        scores.push(passed());
        next();pin('radiator');next();pin('block');
        scores.push(passed());
        next();pin('inputshaft');
        scores.push(passed());
        if(!notes().textContent.includes('Задание пройдено'))throw Error('Нет итога');
        click('[data-tv-exit]');
      }finally{Math.random=random}
      return scores;
    });
    assert.deepEqual(trial,[false,false,false,true]);
    await page.reload({timeout:30000});
    await page.locator('.tv-truck').waitFor();
    assert(await page.evaluate(()=>Lab.get('orientation',{}).passed.includes('truck')));
    for(const width of [1280,1024,768,360,320]){
      await page.setViewportSize({width,height:750});
      const issues=await page.evaluate(()=>{
        const issues=[];
        for(const view of ['top','bottom','side']){
          document.querySelector('[data-tv-view="'+view+'"]').click();
          if(document.documentElement.scrollWidth>window.innerWidth+1)issues.push('Ширина '+view);
          const boxes=[...document.querySelectorAll('.tv-pin')].map(b=>b.getBoundingClientRect());
          boxes.forEach((box,i)=>{
            if(box.left<0||box.right>innerWidth||box.width<25||boxes.slice(i+1).some(b=>box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top))issues.push(view+' '+(i+1));
          });
        }
        return issues;
      });
      assert.deepEqual(issues,[],String(width));
    }
    await page.locator('.tv-select select').selectOption('tank');
    assert.equal(await page.locator('.tv-notes h3').textContent(),'Топливный бак');
    await page.locator('[data-tv-view="bottom"]').click();
    assert.equal(await page.locator('.tv-pin[aria-pressed="true"]').getAttribute('data-tv-id'),'tank');
    await page.locator('.tv-pin[data-tv-id="clutch"]').press('Enter');
    assert.equal(await page.locator('.tv-notes h3').textContent(),'Сцепление');
    for(const [id,href] of routes){
      assert(href.startsWith('#garage/map~tractor~')&&href.endsWith('~'+id),id+' → '+href);
      await page.evaluate(hash=>{location.hash=hash},href);
      await page.locator('[data-mm-part="'+id+'"]').waitFor();
    }
    await page.evaluate(()=>Lab.route('garage','truck~prop'));
    await page.locator('.tv-pin[data-tv-id="prop"][aria-pressed="true"]').waitFor();
    assert.equal(await page.locator('.tv-notes h3').textContent(),'Карданный вал');
    assert.deepEqual(errors,[]);
    console.log('Тягач 6×4 · 3 вида, 12 узлов, 36 привязок, печать, задание, сохранение и 5 ширин экрана'+(packed?' · автономно':''));
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
