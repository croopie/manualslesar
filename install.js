(() => {
'use strict';
const base=new URL('./',location.href).href;
const packed=base+'mechanic-lab.html';
const launch=packed+'#shift';
const worker=base+'sw.js';
const cacheName='mechanic-lab:offline:'+base;
const manifest=base+'manifest.webmanifest';
const icons=[base+'icon-192.png',base+'icon-512.png'];
const assets=[manifest,...icons,packed];
const web=location.protocol==='https:'||location.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
let promptEvent=null,downloading=null;
function supported(){
  try{return web&&isSecureContext&&!!navigator.serviceWorker&&!!window.caches}catch{return false}
}
async function ready(){
  try{
    if(navigator.serviceWorker.controller?.scriptURL!==worker||!await caches.has(cacheName))return false;
    const files=await (await caches.open(cacheName)).keys();
    return assets.every(url=>files.some(file=>file.url===url));
  }catch{return false}
}
function attachManifest(){
  if(document.querySelector('link[rel=manifest]'))return;
  for(const [rel,href] of [['manifest',manifest],['apple-touch-icon',icons[0]]]){
    const link=document.createElement('link');link.rel=rel;link.href=href;
    document.head.append(link);
  }
}
// No registration or manifest request on a first visit. An existing offline
// copy can supply both the manifest and the icon from the same worker.
if(supported()&&navigator.serviceWorker.controller?.scriptURL===worker){
  ready().then(ok=>{if(ok)attachManifest()});
}
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();promptEvent=event;
  const b=document.querySelector('#sh-install');
  if(b)b.hidden=false;
});
window.addEventListener('appinstalled',()=>{
  promptEvent=null;
  const b=document.querySelector('#sh-install');
  if(b)b.hidden=true;
});
async function getFile(url){
  const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',mode:'same-origin',redirect:'error'});
  if(res.status!==200)throw Error('download');
  if(url===packed){
    // A static host may return its generic start page with status 200.
    // Require a complete portable document before replacing the last copy.
    const blob=await res.clone().blob();
    const end=await blob.slice(-2400).text();
    if(!/^text\/html/i.test(blob.type)||!end.includes("getElementById('embedded-'")||!end.trim().endsWith('</html>'))throw Error('app');
  }else if(url===manifest){
    const m=await res.clone().json();
    if(new URL(m.start_url,base).href!==launch||!icons.every(src=>m.icons.some(i=>new URL(i.src,base).href===src)))throw Error('manifest');
  }else{
    const header=new DataView((await res.clone().arrayBuffer()));
    const size=url===icons[0]?192:512;
    if(header.getUint32(0)!==0x89504e47||header.getUint32(16)!==size||header.getUint32(20)!==size)throw Error('icon');
  }
  return res;
}
async function prepare(){
  await navigator.serviceWorker.register(worker,{scope:base,updateViaCache:'none'});
  const files=await Promise.all(assets.map(getFile));
  const cache=await caches.open(cacheName);
  // Write the portable app last so a failed update leaves the old app available.
  for(let i=0;i<assets.length;i++)await cache.put(assets[i],files[i]);
  await navigator.serviceWorker.ready;
  if(!await ready())throw Error('worker');
  attachManifest();
}
const copies=`<section class="panel sh-block"><h2>Ваши данные</h2>
  <p>Журнал, фотографии и учёба остаются в хранилище браузера. В файле приложения их нет. Перед сменой браузера, установкой на другое устройство или очисткой данных сохраните обе копии.</p>
  <a class="text-link" href="#journal/backup">Журнал с фотографиями →</a>
  <a class="text-link" href="#progress/backup">Учёба и карточки →</a>
  <small>Если после установки журнал пуст, откройте эти разделы и импортируйте свои копии. Храните файлы в защищённом месте.</small></section>`;
function render(box){
  const local=location.protocol==='file:';
  const manual='<a class="text-link" download="mechanic-lab.html" href="./mechanic-lab.html">Скачать отдельный файл для ПК →</a>';
  const enabled=supported();
  const body=local?
    '<h2>Открыто с устройства</h2><p>Файл mechanic-lab.html работает без интернета. Сохраните его в постоянной папке и открывайте в одном браузере. Не пользуйтесь приватным режимом.</p><p>Установить приложение на главный экран из локального файла нельзя. Для этого нужна веб-версия по HTTPS.</p>':
    !enabled?'<h2>Установка недоступна</h2><p>Нужен современный браузер с доступом к хранилищу и адрес по HTTPS или localhost. Для работы на ПК скачайте файл и откройте его в браузере.</p>'+manual:
    `<h2>Работа без интернета</h2>
      <p>Скачайте мастерскую с уроками, поиском и PDF. Для внешних книг и сайтов понадобится сеть.</p>
      <button class="btn primary" id="sh-cache" disabled>Скачать для работы без сети</button>
      <div id="sh-cache-status" role="status"></div>
      <div id="sh-cached" hidden>
        <a class="text-link" id="sh-launch" href="./mechanic-lab.html#shift">Открыть «Мою смену» без сети →</a>
        <p>Откройте эту ссылку и добавьте страницу на главный экран. В Chrome на Android выберите в меню «Установить приложение» или «Добавить на главный экран». В Safari на iPhone нажмите «Поделиться» → «На экран Домой».</p>
        <button class="btn" id="sh-install" hidden>Установить приложение</button>
        <p class="fine muted">Перед сменой включите авиарежим и проверьте запуск с ярлыка. Если браузер освободит место и удалит копию, скачайте её заново.</p>
      </div>${manual}`;
  box.innerHTML='<div class="sh-layout"><section class="panel sh-block">'+body+'</section>'+copies+'</div>';
  if(!enabled)return;
  const button=box.querySelector('#sh-cache'),note=box.querySelector('#sh-cache-status');
  const install=box.querySelector('#sh-install'),cached=box.querySelector('#sh-cached');
  async function refresh(){
    button.disabled=true;
    let failed=false;
    if(downloading){
      note.textContent='Загружаю мастерскую. Оставьте страницу открытой.';
      try{await downloading}catch{failed=true}
    }
    const ok=await ready();
    button.disabled=false;
    button.textContent=ok?'Обновить офлайн-копию':'Скачать для работы без сети';
    cached.hidden=!ok;
    install.hidden=!promptEvent;
    note.textContent=failed?'Загрузка не удалась. Проверьте сеть и свободное место.'+(ok?' Можно открыть сохранённую копию.':''):
      ok?'Мастерская сохранена. Для запуска используйте ссылку ниже.':'';
  }
  install.onclick=async()=>{
    if(!promptEvent)return;
    const event=promptEvent;promptEvent=null;install.hidden=true;
    try{await event.prompt()}catch{note.textContent='Добавьте страницу через меню браузера.'}
  };
  button.onclick=()=>{
    downloading??=prepare().finally(()=>{downloading=null});
    refresh();
  };
  refresh();
}
window.ShiftInstall={render};
})();
