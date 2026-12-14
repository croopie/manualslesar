'use strict';
const base=self.registration.scope;
const cacheName='mechanic-lab:offline:'+base;
const packed=base+'mechanic-lab.html';
const allowed=new Set([packed,base+'manifest.webmanifest',base+'icon-192.png',base+'icon-512.png']);

// Only an explicit download from the app writes the four public files.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.cache==='no-store')return;
  // Fragment routes may be present on a navigation request even though
  // the local document is the same for every workshop screen.
  const url=request.url.split('#',1)[0];
  if(allowed.has(url)){
    event.respondWith(caches.match(url,{cacheName}).then(hit=>hit||fetch(request)));
  }else if(request.mode==='navigate'&&(url===base||url===base+'index.html')){
    event.respondWith(fetch(request).catch(async err=>{
      const cached=await caches.match(packed,{cacheName});
      if(!cached)throw err;
      return Response.redirect(packed+'#shift');
    }));
  }
});
