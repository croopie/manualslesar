const {open}=require('./browser.cjs');
const path=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
 const {page,browser,errors}=await open();
 try{
  await page.emulateMedia({media:'print'});
  const report=await page.evaluate(async()=>{
   document.title='Дефектовка по фото · Механик.лаб';
   const album=await Damage.preparePrint();
   await document.fonts.ready;
   const sheets=[...album.querySelectorAll('.dm-sheet')];
   const bad=sheets.flatMap((sheet,i)=>{
    const img=sheet.querySelector('img');
    const source=sheet.querySelector('a[href^="https://commons.wikimedia.org/wiki/"]');
    return img?.naturalWidth && source && sheet.scrollHeight<=sheet.clientHeight+1 &&
     sheet.scrollWidth<=sheet.clientWidth+1 ? [] : [i+1];
   });
   return {photos:new Set([...album.querySelectorAll('img')].map(img=>img.src)).size,pages:sheets.length,bad};
  });
  assert.deepEqual(report,{photos:20,pages:20,bad:[]});
  assert.deepEqual(errors,[]);
  await page.pdf({path:path.resolve(__dirname,'../damage-atlas.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true,timeout:90000});
  console.log('Атлас дефектов A4',report);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
