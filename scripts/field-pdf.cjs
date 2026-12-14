'use strict';
// node scripts/field-pdf.cjs — A5 pocket reference, built independently of the app.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const local = name => path.join(root, name);
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad = n => String(n).padStart(2,'0');
const icons = {
 engine:'M3 8h4V5h10v3h3v2h2v8h-3v-3h-2v4H9l-3-3H3z M9 2h6 M12 2v3 M1 10v5 M12 9l-2 4h4l-2 3',
 shift:'M5 6v12 M12 6v12 M19 6v6H5 M3 4h4 M10 4h4 M17 4h4 M3 20h4 M10 20h4',
 fluid:'M12 2C10 6 5 10 5 15a7 7 0 1 0 14 0c0-5-5-9-7-13z M9 15a3 3 0 0 0 3 3',
 tool:'M14 5l5 5 3-3a6 6 0 0 1-8 7l-7 7a3 3 0 0 1-4-4l7-7a6 6 0 0 1 7-8z M5 19l1-1',
 book:'M3 4h16a2 2 0 0 1 2 2v14H5a2 2 0 0 1-2-2z M7 4v16 M11 9h6 M11 13h4',
 index:'M3 5h1 M8 5h13 M3 12h1 M8 12h13 M3 19h1 M8 19h13',
 warning:'M12 3L1.5 21h21z M12 9v5 M12 17v.1',
 check:'M4 12l5 5L20 6',
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
function theme(name) {
 if (/гидр|маслопоток/i.test(name)) return ['fluid','#086981','#e7f5f9'];
 if (/двиг|дизел/i.test(name)) return ['engine','#a44914','#fff0e5'];
 if (/кпп|трансмис|коробк/i.test(name)) return ['shift','#5543a8','#f2efff'];
 return ['tool','#116b57','#e9f7f3'];
}
const css=`
@page{size:A5 portrait;margin:0}
*{box-sizing:border-box}
body{margin:0;background:white;color:#1e283d;font:16px/1.32 Arial,"Liberation Sans",sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact}
h1,h2,p,ol,li{margin:0;padding:0}
h1,h2,b,strong{font-weight:700}
h1{font-size:1.69em;line-height:1.08;letter-spacing:-.025em}
h2{font-size:1.14em;line-height:1.15}
svg{width:1.25em;height:1.25em;vertical-align:middle;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
a{color:#5143a8;text-decoration:none;font-weight:700}
.page{--accent:#5143a8;--tint:#f2efff;width:148mm;height:209.6mm;padding:7mm 8.5mm 6mm;display:grid;grid-template-rows:7.3mm minmax(0,1fr) 7mm;gap:3.2mm;break-inside:avoid;break-after:page}
.page:last-child{break-after:auto}
header,footer,header a,footer a,.tag,.nav{display:flex;align-items:center}
header,footer{justify-content:space-between;font-size:13px;line-height:1.2}
header{border-bottom:1.1px solid #ced3e0;padding-bottom:2.4mm}
header strong{font-size:17px;letter-spacing:-.045em}
header strong b{color:#6551cc}
header a,footer a{gap:.42em}
footer{border-top:1.1px solid #ced3e0;padding-top:2.1mm;color:#57627a}
footer .nav{gap:1em}
footer b{font-variant-numeric:tabular-nums}
.content{min-width:0;min-height:0}
.content h1{margin:.24em 0 .46em}
.content .tag{color:var(--accent);font-size:.86em;font-weight:bold;gap:.45em}
.tag i{font-style:normal;font-weight:bold;margin-left:auto;font-size:.91em;text-transform:uppercase;letter-spacing:.055em}
.notice,.verify{padding:.56em .72em;border-radius:.47em;line-height:1.28}
.notice{color:#812a16;background:#fff0eb;border-left:3px solid #d15a36}
.notice svg,.verify svg{margin:-.14em .23em 0 0;width:1.09em;height:1.09em}
.ask{margin:.76em 0 .65em}
.ask b{color:var(--accent)}
ol{list-style:none;border-bottom:1px solid #d8dcea;margin-bottom:.7em}
li{display:grid;grid-template-columns:1.65em minmax(0,1fr);gap:.6em;align-items:start;padding:.59em 0;border-top:1px solid #d8dcea}
li .n{display:grid;place-items:center;color:var(--accent);background:var(--tint);font-weight:bold;height:1.65em;border-radius:.38em;line-height:1}
li p{margin-top:.19em}
li p b{color:var(--accent)}
.verify{background:#eaf7f1;color:#145843}
.en{display:grid;align-items:baseline;grid-template-columns:auto 1fr;gap:.62em;margin-top:.85em;line-height:1.21}
.en b{font-size:.77em;letter-spacing:.09em;color:#5441b5}
.en span{font-size:1.06em;font-weight:700}
.toc .content h1{font-size:1.64em;margin:0 0 .22em}
.toc .intro{font-size:.91em;color:#485571;line-height:1.28}
.toc section{margin-top:.78em}
.toc h2{display:flex;align-items:center;gap:.42em;font-size:1.12em;color:var(--accent);background:var(--tint);border-radius:.43em;padding:.3em .52em}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.75em;color:#233049;font-weight:400;padding:.245em .42em;border-bottom:1px solid #dce1ea;line-height:1.18}
.row b{font-size:.92em;font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums}
.toc .other{margin-top:.8em;color:#5143a8;font-size:.95em}
.log h1{margin-top:0}
.log .content{font-size:16px;display:grid;grid-template-rows:auto auto repeat(5,1fr);gap:2.7mm}
.log .content p{font-size:.91em;color:#485571}
.log .ident{display:grid;grid-template-columns:28% 1fr;gap:1.8em}
.log .ident div{font-weight:bold;border-bottom:1px solid #8c96ac;padding-bottom:1.4em}
.log .field{display:grid;grid-template-rows:auto 1fr 1fr;gap:.1em}
.log .field span{color:#57627a;font-size:.88em}
.log .field h2{font-size:1em;display:inline-block;margin-right:.36em}
.log .field i{border-bottom:1px solid #a7afc1}
`;
function loadData(){
 const scope={window:{}};
 for(const name of ['field-guide','guide-hydraulics','guide-engine','guide-gears','guide-mechanics']){
   const f=local(name+'.js');
   vm.runInNewContext(fs.readFileSync(f,'utf8'),scope,{filename:f,timeout:3000});
 }
 return scope.window.fieldGuide;
}
function groupsOf(rows){
 if(!Array.isArray(rows)||rows.length!==152)throw Error('Ожидалось 152 карточек симптомов');
 const groups=new Map(), ids=new Set();
 const valid=s=>typeof s==='string'&&s.trim();
 for(const r of rows){
  if(!r||!['id','title','group','stop','ask','en','verify'].every(k=>valid(r[k]))||ids.has(r.id))
    throw Error('Проверьте поля или уникальность карточки '+r?.id);
  if(!Array.isArray(r.branches)||r.branches.length<2||r.branches.some(b=>!b||!['fact','why','next'].every(k=>valid(b[k]))))
    throw Error('Неполная развилка в '+r.id);
  ids.add(r.id);
  if(!groups.has(r.group))groups.set(r.group,[]);
  groups.get(r.group).push(r);
 }
 if(groups.size!==4||[...groups.values()].some(list=>list.length!==38))
   throw Error('Нужны четыре системы по 38 симптомов');
 return [...groups.entries()];
}
function compose(rows){
 const groups=groupsOf(rows);
 const menus=groups.flatMap(([name,list])=>[0,19].map(i=>[name,list.slice(i,i+19)]));
 const count=rows.length+menus.length+1;
 const color=name=>{const [,accent,tint]=theme(name);return 'style="--accent:'+accent+';--tint:'+tint+'"';};
 const journal='<a href="#journal">'+icon('book')+'Бортовой журнал</a>';
 const back=n=>'<a href="#toc-'+n+'">'+icon('index')+'К указателю</a>';
 function sheet(id,kind,page,body,nav,attr=''){
   return '<section class="page '+kind+'" id="'+id+'" '+attr+'>'+
     '<header><strong>механик<b>.лаб</b></strong>'+(kind==='log'?back(1):journal)+'</header>'+
     '<div class="content">'+body+'</div>'+
     '<footer><div class="nav">'+nav+'</div><b>'+pad(page)+' / '+count+'</b></footer></section>';
 }
 const cards=[];
 const entries=menus.map(([name,items],g)=>{
    const links=items.map(r=>{
      const page=cards.length+menus.length+1, id='symptom-'+page, toc=g+1;
      const branches=r.branches.map((b,i)=>`<li><span class="n">${i+1}</span><div><strong>${esc(b.fact)}</strong>
        <p>${esc(b.why)}</p><p><b>Дальше</b> · ${esc(b.next)}</p></div></li>`).join('');
      const body=`<div class="tag">${icon(theme(name)[0])}${esc(name)}<i>Памятка · ${pad(page-menus.length)}</i></div>
        <h1>${esc(r.title)}</h1>
        <div class="notice">${icon('warning')}<b>Безопасность</b> · ${esc(r.stop)}</div>
        <p class="ask"><b>Уточните</b> · ${esc(r.ask)}</p>
        <ol>${branches}</ol>
        <div class="verify">${icon('check')}<b>Проверка результата</b> · ${esc(r.verify)}</div>
        <div class="en"><b>EN</b><span lang="en">${esc(r.en)}</span></div>`;
      cards.push(sheet(id,'card',page,body,back(toc),color(name)));
      return '<a class="row" href="#'+id+'"><span>'+esc(r.title)+'</span><b>'+pad(page)+'</b></a>';
    }).join('');
    return '<section '+color(name)+'><h2>'+icon(theme(name)[0])+esc(name)+' · '+(g%2+1)+' из 2</h2>'+links+'</section>';
 });

 const index=entries.map((entry,i)=>{
   const n=i+1,links=groups.map(([name],k)=>'<a href="#toc-'+(2*k+1)+'">'+name+'</a>').join(' · ');
   const description='Уточните, когда проявился признак. Сверьте вывод с документацией машины. Опасные работы выполняет подготовленный специалист.';
   const body='<h1>Поиск по симптомам</h1><p class="intro">'+description+'</p>'+entry+'<p class="other">'+links+'</p>';
   const nav=(n>1?'<a href="#toc-'+(n-1)+'">← Назад</a>':'')+'<b>Указатель · '+n+' / '+entries.length+'</b>'+
     (n<entries.length?'<a href="#toc-'+(n+1)+'">Далее →</a>':'');
   return sheet('toc-'+n,'toc',n,body,nav);
 });
 const form=[
   ['Что проверили','Симптом, условия, показание и норма.'],
   ['Какая причина','Чем подтвердили? Что осталось неизвестным?'],
   ['Что сделали','Действие, деталь, номер документа.'],
   ['Как убедились','Сравните с исходным режимом и нормой.'],
   ['Что понял','Какой вопрос задам себе завтра по памяти?']
 ].map(([title,clue])=>'<div class="field"><div><h2>'+title+'</h2><span>'+clue+'</span></div><i></i><i></i></div>').join('');
 const log=sheet('journal','log',count,'<div><h1>Бортовой журнал</h1><p>Одна заявка на лист. Заполняйте вместе с наставником. Неподтверждённую версию отметьте как предположение.</p></div><div class="ident"><div>Дата</div><div>Машина и номер заявки</div></div>'+form,
   groups.map(([name],i)=>'<a href="#toc-'+(2*i+1)+'">'+name+'</a>').join(''));
 return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Поиск по симптомам · Механик.лаб</title><style>'+css+'</style></head><body>'+index.join('')+cards.join('')+log+'</body></html>';
}
async function generate(rows=loadData(),target=local('field-guide.pdf')){
 const html=compose(rows);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
 try{
   const page=await browser.newPage({offline:true});
   await page.emulateMedia({media:'print'});
   await page.setContent(html,{waitUntil:'load'});
   const report=await page.evaluate(async()=>{
     await document.fonts.ready;
     const sheets=[...document.querySelectorAll('.page')];
     const broken=[...document.links].filter(a=>!a.hash||!document.getElementById(a.hash.slice(1))).map(a=>a.href);
     const small=[],bad=[],fonts=[];
     const fitting=el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1;
     for(const sheet of sheets){
       const content=sheet.querySelector('.content');
       let px=sheet.classList.contains('log')?16:sheet.classList.contains('toc')?17:18;
       content.style.fontSize=px+'px';
       while(!fitting(content)&&px>12){px-=.25;content.style.fontSize=px+'px'}
       if(!fitting(content)||!fitting(sheet)||!content.innerText.trim())bad.push(sheet.id);
       if(px<13)small.push([sheet.id,px]);
       fonts.push(px);
     }
     return {pages:sheets.length,links:document.links.length,small,bad,broken,minPx:Math.min(...fonts)};
   });
   console.log('Карманная памятка A5',report);
   if(report.bad.length||report.broken.length||report.pages!==rows.length+9||report.small.length)throw Error('Проверьте вёрстку и навигацию памятки');
   const pdf=await page.pdf({format:'A5',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true,timeout:90000});
   fs.writeFileSync(target,pdf);
 }finally{await browser.close()}
}
module.exports={generate};
if(require.main===module)generate().catch(e=>{console.error(e);process.exitCode=1});
