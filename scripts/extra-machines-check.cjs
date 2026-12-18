'use strict';
const assert=require('node:assert/strict');
const {open}=require('./browser.cjs');
const ids=['crane','miller','recycler','mixer','backhoe','telehandler'];

async function main(){
 const packed=process.argv.includes('--packed');
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html');
 try{
  page.setDefaultTimeout(10000);
  await page.evaluate(()=>Lab.route('garage','extra'));
  await page.locator('#xm-model').waitFor();
  const actual=await page.evaluate(()=>ExtraMachines.machines.map(m=>{
   const doc=new DOMParser().parseFromString(m.art,'image/svg+xml');
   if(doc.querySelector('parsererror')||!doc.querySelector('svg')||/NaN|undefined/.test(m.art))throw Error('SVG '+m.id);
   if(doc.querySelectorAll('text').length!==4||m.parts.length!==4||m.tasks.length!==2)throw Error('Неполная схема '+m.id);
   for(const [i,q] of m.tasks)if(!m.parts[i]||q.length<50)throw Error('Неверный вопрос '+m.id);
   return m.id;
  }));
  assert.deepEqual(actual,ids);
  for(const width of [1280,360]){
   await page.setViewportSize({width,height:780});
   for(const id of ids){
    await page.locator('#xm-model').selectOption(id);
    await page.locator('.xm-notes a[href="#garage/map~'+id+'"]').waitFor();
    await page.evaluate(id=>{
     const m=ExtraMachines.machines.find(m=>m.id===id);
     const root=document.querySelector('.xm');
     const check=(ok,message)=>{if(!ok)throw Error(id+' '+message)};
     check(root.querySelector('.xm-side h2').textContent===m.en,'английское название');
     const nodes=[...root.querySelectorAll('.xm-pin')];
     check(nodes.length===4,'метки');
     const box=root.querySelector('.xm-art').getBoundingClientRect();
     nodes.forEach((node,i)=>{
      const a=node.getBoundingClientRect();
      check(a.left>=box.left&&a.right<=box.right&&a.top>=box.top&&a.bottom<=box.bottom,'обрезана метка '+i);
      for(const b of nodes.slice(i+1).map(el=>el.getBoundingClientRect())){
       check(a.right<b.left||a.left>b.right||a.bottom<b.top||a.top>b.bottom,'наложение меток '+i);
      }
      for(const btn of [node,root.querySelectorAll('.xm-list button')[i]]){
       btn.click();
       const p=m.parts[i];
       check(node.getAttribute('aria-pressed')==='true','состояние '+i);
       check(root.querySelector('.xm-point h2').textContent===p.name,'название '+i);
       check(root.querySelector('.xm-point [lang=en]').textContent===p.en,'перевод '+i);
       check(root.querySelector('.xm-point p').textContent===p.description,'описание '+i);
       check(document.documentElement.scrollWidth<=innerWidth+1,'ширина '+i);
      }
     });
    },id);
   }
  }
  const totals=await page.evaluate(()=>{
   const root=document.querySelector('.xm');
   const check=(ok,message)=>{if(!ok)throw Error(message)};
   const btn=action=>root.querySelector('[data-xm="'+action+'"]');
   const done=()=>Lab.get('orientation',{passed:[]}).passed.includes('extra');
   const seen=new Map();
   btn('start').click();
   let first;
   for(let i=0;i<7;i++){
    const q=root.querySelector('.xm-quiz>p').textContent;
    const m=ExtraMachines.machines.find(m=>m.tasks.some(([,text])=>text===q));
    const [correct]=m.tasks.find(([,text])=>text===q);
    if(!i)first=q;
    check(i===6?q===first:!seen.has(m.id),'Порядок повтора '+m.id);
    seen.set(m.id,q);
    const pins=[...root.querySelectorAll('.xm-pin')];
    check(!done(),'Преждевременный зачёт');
    pins[i?correct:(correct+1)%pins.length].click();
    check(pins.every(b=>b.disabled),'Незаблокированный ответ');
    check(pins[correct].classList.contains('xm-right'),'Нужный узел не показан');
    check(root.querySelector('.xm-feedback').textContent.includes(m.parts[correct].description),'Нет объяснения');
    if(!i){
     pins[correct].click();
     check(root.querySelector('.xm-miss')&&!done(),'Ответ изменён повторным нажатием');
    }
    if(i<6)btn('next').click();
   }
   check(done(),'Проверка не зачтена');
   check(!root.closest('#root').querySelector('[data-mm-tab=extra] .mm-tick').hidden,'Нет отметки зачёта');
   check(backupTools.parseBackup(JSON.stringify(backupTools.backup())).data.orientation.passed.includes('extra'),'Нет в копии');
   btn('start').click();
   btn('learn').click();
   check(root.querySelector('#xm-model').value==='telehandler','Не восстановлена последняя машина');
   return seen.size;
  });
  assert.equal(totals,ids.length);
  assert.deepEqual(errors,[]);
  console.log('Спецтехника. Проверены 6 схем, 24 узла, зачёт с повторением, сохранение и экраны 1280/360.',packed?'Автономная сборка.':'Исходники.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
