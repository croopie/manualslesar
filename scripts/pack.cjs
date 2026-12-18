'use strict';
// A portable edition with no external scripts, fonts, photos or document dependencies.
const fs=require('node:fs');
const path=require('node:path');
const dir=path.join(__dirname,'..');
const read=(name,enc='utf8')=>fs.readFileSync(path.join(dir,name),enc);
let app=read('index.html');
app=app.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>\n'+read(file)+'\n</style>');
app=app.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 let src=read(file);
 if(file==='atlas.js'||file==='photos.js'||file==='damage-data.js'||file==='pro-photo-data.js')src=src.replace(/images\/[a-z-]+\.jpg/g,img=>'data:image/jpeg;base64,'+read(img,'base64'));
 if(/<\/script/i.test(src))throw Error('Embedded closing tag: '+file);
 return '<script>\n'+src+'\n</script>';
});
const attachment=(file,type)=>'<script type="application/octet-stream" data-type="'+type+'" id="embedded-'+file+'">'+read(file,'base64')+'</script>';
app=app.replace('</body>',()=>attachment('manual.html','text/html;charset=utf-8')+attachment('manual.pdf','application/pdf')+attachment('field-guide.pdf','application/pdf')+attachment('machine-guide.pdf','application/pdf')+`
<script>
(() => {
 const urls = {};
 document.addEventListener('click', e => {
   const a=e.target.closest('a[href="manual.html"],a[href="manual.pdf"],a[href="field-guide.pdf"],a[href="machine-guide.pdf"]');
   if (!a) return;
   e.preventDefault();
   const name=a.getAttribute('href');
   if(!urls[name]){
     const src=document.getElementById('embedded-'+name);
     const bytes=Uint8Array.from(atob(src.textContent),v=>v.charCodeAt(0));
     urls[name]=URL.createObjectURL(new Blob([bytes],{type:src.dataset.type}));
   }
   const link=document.createElement('a'); link.href=urls[name];
   if(name.endsWith('.pdf'))link.download=name;
   else{link.target='_blank';link.rel='noopener'}
   document.body.append(link);link.click();link.remove()
 });
})();
</script></body>`);
if(/<(?:script src|link rel="stylesheet")/.test(app)||app.includes("'images/"))throw Error('Offline file has external dependencies');
fs.writeFileSync(path.join(dir,'mechanic-lab.html'),app);
console.log('mechanic-lab.html', Buffer.byteLength(app),'bytes');
