'use strict';
// A real service worker needs a loopback origin. No external server, user
// profile or public endpoint is involved. Stop the server before cold launch.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name));
const index=read('index.html').toString();
const packed=read('mechanic-lab.html');
const manifest=JSON.parse(read('manifest.webmanifest'));
const assets=['mechanic-lab.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const publicFiles=new Set(['index.html','sw.js',...assets,
  ...[...index.matchAll(/(?:src|href)="([\w.-]+\.(?:css|js))"/g)].map(m=>m[1])]);
const types={js:'text/javascript',css:'text/css',png:'image/png',html:'text/html',webmanifest:'application/manifest+json'};
async function main(){
  let replace=false,broken=false,browser;
  const received=[],errors=[];
  const server=http.createServer((req,res)=>{
    if(req.url==='/favicon.ico'){res.writeHead(204).end();return}
    const name=req.url.slice('/lab/'.length);
    if(!req.url.startsWith('/lab/')||!publicFiles.has(name)||req.method!=='GET'){
      errors.push(req.method+' '+req.url);res.writeHead(404).end();return;
    }
    received.push(name);
    const body=name==='mechanic-lab.html'?(broken?index:packed):read(name);
    if(name==='mechanic-lab.html')res.setHeader('X-Test-Revision',broken?'bad':replace?'updated':'first');
    res.writeHead(200,{'Content-Type':types[name.split('.').pop()],'Cache-Control':'no-cache'});
    res.end(body);
  });
  try{
    await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port+'/lab/';
    const launch=new URL(manifest.start_url,base).href;
    assert.equal(launch,base+'mechanic-lab.html#shift');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
    const context=await browser.newContext({viewport:{width:360,height:800}});
    context.setDefaultTimeout(12000);
    context.on('page',p=>p.on('pageerror',err=>errors.push(err.message)));
    const page=await context.newPage();
    await page.goto(base+'index.html#shift/install');
    await page.waitForSelector('#sh-cache:enabled');
    assert.ok(!received.some(name=>assets.includes(name)||name==='sw.js'),'unrequested download');
    assert.equal(await page.locator('link[rel=manifest]').count(),0);
    assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).length),0);
    await page.evaluate(()=>localStorage.setItem('private-note','Личные записи остаются в браузере'));
    const download=async()=>{
      await page.click('#sh-cache');
      await page.waitForSelector('#sh-cache:enabled');
      return page.locator('#sh-cache-status').textContent();
    };
    assert.match(await download(),/сохранена/);
    assert.equal(await page.locator('link[rel=manifest]').count(),1);
    assert.equal(await page.locator('#sh-launch').evaluate(a=>a.href),launch);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const files=await page.evaluate(async()=>{
      const keys=await caches.keys();
      const rows=await Promise.all(keys.map(async key=>(await (await caches.open(key)).keys()).map(r=>r.url)));
      return rows.flat().sort();
    });
    assert.deepEqual(files,assets.map(name=>base+name).sort());
    replace=true;
    assert.match(await download(),/сохранена/);
    broken=true;
    assert.match(await download(),/не удалась.*сохранённую копию/);
    assert.equal(received.filter(name=>name==='mechanic-lab.html').length,3);
    await page.close();
    server.close();server.closeAllConnections();
    await context.setOffline(true);
    const offline=await context.newPage();
    const response=await offline.goto(launch);
    assert.ok(response.fromServiceWorker());
    assert.equal(response.headers()['x-test-revision'],'updated');
    await offline.waitForSelector('#sh-search');
    assert.equal(await offline.locator('script[src],link[rel=stylesheet]').count(),0);
    assert.equal(await offline.evaluate(()=>localStorage.getItem('private-note')),'Личные записи остаются в браузере');
    await offline.click('[data-go=shift][data-detail=install]');
    await offline.waitForSelector('#sh-launch');
    await offline.waitForSelector('link[rel=manifest]',{state:'attached'});
    assert.deepEqual(errors,[]);
    console.log('Проверены загрузка по запросу, четыре файла в кэше, обновление, отказ от повреждённой копии и запуск смены без сервера.');
  }finally{
    server.close();server.closeAllConnections();
    if(browser)await browser.close();
  }
}
main().catch(err=>{console.error(err);process.exitCode=1});
