'use strict';
(() => {
  const prefix='mlab3:', cache=new Map();
  function warn(){const b=document.getElementById('storage');b.hidden=false;b.textContent='Нет доступа к хранилищу браузера. Скачайте копию прогресса перед закрытием.'}
  function get(key, fallback) {
    if(cache.has(key)) return structuredClone(cache.get(key));
    try { const value=localStorage.getItem(prefix+key);if(value!==null)return JSON.parse(value)??fallback } catch{warn()}
    return structuredClone(fallback);
  }
  function set(key,value) {
    cache.set(key,structuredClone(value));
    try {localStorage.setItem(prefix+key,JSON.stringify(value))}catch{warn()}
    window.dispatchEvent(new CustomEvent('mlprogress',{detail:key}));
  }
  function shuffle(array) {
    const a=[...array]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a;
  }
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths={
    lock:'M5 10H19V21H5Z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
    levels:'M4 4h6v6H4Z M14 4h6v6h-6Z M4 14h6v6H4Z M14 14h6v6h-6Z',
    case:'M3 7h18v14H3Z M9 7V4h6v3 M3 12h18 M10 11h4v3h-4Z',
    journal:'M5 3H20V21H5Z M3 7H7 M3 12H7 M3 17H7 M10 8H16 M10 12H16 M10 16H14',
    camera:'M3 7H7L9 4H15L17 7H21V20H3Z M16 13A4 4 0 1 1 8 13A4 4 0 0 1 16 13Z',
    guide:'M4 4H20V16H10L5 21V16H4Z M9 8A3 2 0 1 1 12 10V11 M12 13V13.1',
    bookmark:'M5 3H19V21L12 16 5 21Z', garage:'M2 21V8L12 3 22 8V21 M6 21V10H18V21 M6 14H18 M6 18H18',
    home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    atlas:'m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10M7 5l9 5',
    lang:'M2 5h12M8 2v3M4 8q2 6 8 8M12 5Q10 14 3 17M12 21l5-13 5 13M14 17h6',
    math:'M5 2h14v20H5z M8 6h8M9 11h.2M15 11h.2M9 15h.2M15 15h.2M9 19h.2M15 19h.2',
    wrench:'M21 4.7a6 6 0 0 1-7.6 8.4l-7.6 7.6a2.6 2.6 0 1 1-3.7-3.7l7.6-7.6A6 6 0 0 1 18.1 2l-4 4 3.4 3.2z',
    drop:'M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13zM8 15q0 3 3 3',
    library:'M4 4v16M8 4v16M12 5v15M16 4l5 15',
    progress:'M4 20V9M10 20V4M16 20v-7M22 20H2',
    next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
    search:'M19 19l-4-4M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
    close:'M5 5l14 14M5 19 19 5', menu:'M3 5h18M3 12h18M3 19h18',check:'m4 12 5 5 11-11',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
    download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',flag:'M5 22V3q4-3 8 0 4 3 7 0v10q-3 3-7 0-4-3-8 0',
    chart:'M3 12h5l3-8 4 16 3-8h4',out:'M6 18 18 6M6 6h12v12',star:'M12 2l2.7 6.6L22 9l-5.6 4.6L18 21l-6-4-6 4 1.6-7.4L2 9l7.3-.4z'
  };
  function icon(name,w=20){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}
  function download(name,content,type='text/plain;charset=utf-8'){
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function modal(title,body){
    const dlg=document.getElementById('overlay'), inside=document.getElementById('inside');
    inside.innerHTML='<div class="dlg-top"><h2 id="dialogtitle">'+esc(title)+'</h2><button class="icon-btn" aria-label="Закрыть" data-close>'+icon('close')+'</button></div><div class="dlg-body">'+body+'</div>';
    inside.querySelector('[data-close]').onclick=()=>dlg.close();
    if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
    return inside.querySelector('.dlg-body');
  }
  const d=document.getElementById('overlay');
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.addEventListener('close',()=>{if(!d.open)document.getElementById('inside').replaceChildren()});
  function route(page,detail=''){
    if(d.open)d.close();const hash='#'+page+(detail?'/'+encodeURIComponent(detail):'');
    if(location.hash===hash)window.renderRoute();else location.hash=hash;
  }
  function snapshot(){
    const keys=new Set(cache.keys());
    try {for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(prefix))keys.add(key.slice(prefix.length))}} catch{warn()}
    return Object.fromEntries([...keys].map(k=>[k,get(k,null)]))
  }
  window.Lab={get,set,esc,shuffle,icon,download,modal,route,snapshot,prefix,cache,day:86400000};
})();
