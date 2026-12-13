'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
async function open(name='index.html', options={}) {
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:960},...options});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 // Route every request to local bytes, preserving a browser storage origin.
 await page.route('**/*',async r=>{
  const url=new URL(r.request().url());
  if(url.origin!=='http://127.0.0.1:3000') {errors.push('Network request: '+url.origin);return r.abort()}
  const file=path.resolve(base,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(base+path.sep)||!fs.existsSync(file)) {errors.push('Missing file: '+file);return r.abort()}
  const ext=path.extname(file);
  const type={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.pdf':'application/pdf'}[ext];
  await r.fulfill({body:fs.readFileSync(file),contentType:type});
 });
 await page.goto('http://127.0.0.1:3000/'+name);
 await page.context().setOffline(true);
 return {page,browser,errors};
}
module.exports={open};
