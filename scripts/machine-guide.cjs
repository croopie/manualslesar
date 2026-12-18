'use strict';
// The same SVGs and technical descriptions feed the interactive and printed maps.
const {open}=require('./browser.cjs');
const path=require('node:path');
const fs=require('node:fs');
const file=path.join(__dirname,'..','machine-guide.pdf');
const css=`
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;color:#1d2940;font:10.5pt/1.38 Arial,sans-serif;print-color-adjust:exact}
article{width:210mm;height:296.5mm;padding:12mm 14mm 10mm;position:relative;break-after:page}
article:last-child{break-after:auto}
header,footer{font-size:9pt;font-weight:bold;display:flex;justify-content:space-between;gap:8mm;align-items:center}
header{border-top:1.3mm solid #5942be;padding-top:3mm;color:#5340af}
footer{border-top:.28mm solid #ccd2e1;padding-top:2.7mm;position:absolute;left:14mm;right:14mm;bottom:9mm;color:#4b5b78}
h1{font-size:21pt;line-height:1.12;margin:5mm 0 2mm;letter-spacing:-.6pt}
h2{font-size:14pt;line-height:1.15;margin:0 0 1mm}
p{margin:0 0 1mm}
section{margin-top:4mm}
em{color:#5540b1;font-style:normal}
figure{margin:2mm 0;text-align:center}
figure svg{max-width:100%;width:100%;height:80mm;display:block}
.parts{font-size:10pt}
.pair{display:grid;gap:3mm;grid-template-columns:1fr 1fr}
.row{display:grid;grid-template-columns:8mm auto;gap:2mm;padding:2mm 0;border-top:.28mm solid #dce2ee}
i{font-size:10pt;height:6mm;width:6mm;font-weight:bold;display:inline-grid;place-items:center;background:#6049d3;color:white;border-radius:50%;font-style:normal}
.row p,.row em{margin:0}
.row em{display:block;font-size:9.5pt}
.truck .row{font-size:9.6pt;line-height:1.25}
.truck figure svg{height:74mm}
aside{padding:3mm 4mm;border-radius:2mm;background:#f0edff;margin:3mm 0}
aside.warning{background:#fff4de;color:#6c420d}
aside.safe{background:#e6f6f0;color:#175644}
.wheel{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5mm;border-top:.3mm solid #d9deec;padding:4mm 0}
.wheel svg{width:100%}
.wheel h2{color:#5844b5;font-size:20pt}
.meta{color:#4a5974;font-size:10pt}
.unit{border-top:.35mm solid #cdd4e4;padding-top:3mm}
.unit h2{color:#24577a}
.unit h3{font-size:11pt;margin:3mm 0 .8mm}
.unit p{margin:0 0 .6mm}
.unit .symptom b{color:#8a510b}
.unit .check b{color:#145f52}
a{color:inherit;text-decoration:none}
.index a{display:flex;gap:4mm;align-items:baseline;line-height:1.65;border-bottom:.2mm solid #dce1ec}
.index a b:last-child{margin-left:auto;color:#5035ac}
.index h2{margin:4mm 0 1mm;font-size:13pt;color:#5141ae}
.index small{color:#4a5874;font-size:9.5pt}
.cover h1{font-size:30pt}
.cover .index a{line-height:1.95}
.cover .index b{font-size:11pt}
.cover .index{margin:4mm 0}
`;
async function main(){
 const {browser,page,errors}=await open();
 try{
   const data=await page.evaluate(()=>({models:Orientation.models,systems:Orientation.systems,
     garage:garagePrint,extra:ExtraMachines.machines,truck:TruckViews.print(),wheels:WheelFormulas.print()}));
   if(errors.length)throw Error(errors.join('\n'));
   await page.setContent(`<!DOCTYPE html><html lang="ru"><meta charset="UTF-8"><title>Карта узлов · Механик.лаб 4.0 Final</title><style>${css}</style><body></body></html>`);
   await page.emulateMedia({media:'print'});
   const count=await page.evaluate(({models,systems,garage,extra,truck,wheels})=>{
    const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const pad=n=>String(n).padStart(2,'0');
    function sheet(id,tag,title,body='',style=''){
      const item=document.createElement('article');
      item.className=style;
      item.id=id;
      item.innerHTML=`<header><span>Механик.лаб &nbsp; / &nbsp; 4.0 Final</span>${esc(tag)}</header>
        <main><h1>${esc(title)}</h1>${body}</main>
        <footer><a href="#start">Карта узлов &nbsp; / &nbsp; Машины</a><a href="#systems">Указатель систем</a><span>${pad(document.body.children.length+1)}</span></footer>`;
      document.body.append(item);
      return item.querySelector('main');
    }
    const fits=main=>main.getBoundingClientRect().bottom<=main.nextElementSibling.getBoundingClientRect().top-6;
    const cover=sheet('start','Приложение к учебнику','Карта узлов','', 'cover');
    const contents=sheet('systems','Быстрый поиск','Указатель систем');
    function entry(id,title,english=''){
      const page=document.getElementById(id);
      return `<a href="#${id}"><b>${esc(title)}</b><small>${esc(english)}</small><b>${page.querySelector('footer span').textContent}</b></a>`;
    }
    const row=(i,ru,en,text)=>`<div class="row"><i>${i}</i><div><b>${esc(ru)}</b><em lang="en">${esc(en)}</em><p>${esc(text)}</p></div></div>`;
    truck.forEach((v,i)=>sheet('truck'+i,'Шасси · 6×4','Тягач · '+v.name.toLowerCase(),
      `<p>${esc(v.description)} Номера на всех трёх видах совпадают.</p><figure>${v.svg}</figure>
       <div class="pair">${[0,6].map(start=>'<div>'+v.parts.slice(start,start+6).map(p=>row(p.number,p.name,p.en,i===1?p.where:p.purpose)).join('')+'</div>').join('')}</div>`,'truck'));
    sheet('wheels','Шасси · типовые варианты','Как читать колёсную формулу',
      `<aside>Первая цифра показывает число колёсных позиций, вторая — сколько из них получают тягу. Две шины рядом на одном конце оси считаются одной позицией. В примерах ниже первая цифра, делённая на два, даёт число осей.</aside>
      <p>Вид сверху. Перед слева. Фиолетовым отмечено руление, зелёным — привод, серым — дополнительная ось без привода.</p>
      <section>${wheels.map(w=>`<div class="wheel">${w.svg}<div><h2>${esc(w.name)}</h2>${esc(w.description)}</div></div>`).join('')}</section>
      <aside class="warning">У 6×2 дополнительная ось может быть перед ведущей или за ней. Возможность подъёма и подруливания зависит от конструкции. Сверьтесь со схемой шасси.</aside>`);
    for(const m of models.slice(1)){
      const x=extra.find(v=>v.id===m.id),g=garage.find(v=>v.id===m.id);
      sheet(m.id,'Устройство машины · '+m.en,m.name,
        `<p>${esc(x?x.work:m.job)}</p><figure>${x?x.art:g.svg}</figure>
        <div class="parts">${(x||g).parts.map((p,i)=>row(i+1,p.name||p.ru,p.en,p.description)).join('')}</div>
        ${x?`<aside class="warning"><b>Признак.</b> ${esc(x.fault)}</aside><aside class="safe">${esc(x.safe)}</aside>`:''}`);
    }
    for(const s of systems){
      const names=s.models.length===models.length-1&&!s.models.includes('trailer')?'Все машины из указателя, кроме полуприцепа':models.filter(m=>s.models.includes(m.id)).map(m=>m.name).join(' · ');
      let pageNo=0;
      const next=()=>sheet('sys-'+s.id+(pageNo?'-'+pageNo:''),'Система и узлы',s.name+(pageNo++?' · продолжение':''),`<p class="meta">${esc(names)}</p>`);
      let main=next();
      for(const u of s.units){
        const unit=document.createElement('section');
        unit.className='unit';
        unit.innerHTML=`<h2>${esc(u.name)}</h2><p>${esc(u.description)}</p>`+u.parts.map(p=>`<h3>${esc(p.name)} &nbsp; <em lang="en">${esc(p.en)}</em></h3>
          <p>${esc(p.where)} ${esc(p.purpose)}</p><p class="symptom"><b>Признак.</b> ${esc(p.fault)}</p>
          <p class="check"><b>Проверка.</b> ${esc(p.check)}</p>`).join('');
        main.append(unit);
        if(!fits(main)){main=next();main.append(unit)}
      }
    }
    cover.insertAdjacentHTML('beforeend',`<p>Найдите машину и сверьте номера деталей с рисунком. В указателе на следующей странице выберите систему. Сначала прочитайте только признак, назовите две версии, затем откройте проверку.</p>
      <section class="index">${truck.map((v,i)=>entry('truck'+i,'Седельный тягач · '+v.name.toLowerCase(),'Tractor unit')).join('')}
      ${entry('wheels','Колёсные формулы','4×2 · 6×2 · 6×4 · 8×4')}
      ${models.slice(1).map(m=>entry(m.id,m.name,m.en)).join('')}</section>
      <aside class="warning"><b>Безопасность.</b> Один признак ещё не доказывает поломку. При опасности прекратите работу и сообщите мастеру. Не заходите под поднятые узлы, не вскрывайте линии под давлением. Для реальных работ нужны подготовка, допуск и заводская процедура для этой машины.</aside>`);
    const specific=systems.filter(s=>s.id.endsWith('work'));
    const common=systems.filter(s=>!specific.includes(s));
    contents.insertAdjacentHTML('beforeend',`<p>Приведены примеры компоновок. Сверяйте оснащение, схему, нормы и условия измерения по модели и серийному номеру.</p><section class="index">
      <h2>Шасси, силовая установка и общие системы</h2>${common.map(s=>entry('sys-'+s.id,s.name)).join('')}
      <h2>Рабочее оборудование</h2>${specific.map(s=>entry('sys-'+s.id,models.find(m=>m.id===s.models[0]).name,s.name)).join('')}</section>`);
    for(const main of document.querySelectorAll('main')){
      if(!fits(main)||main.scrollWidth>main.clientWidth+1||main.querySelector('h1').nextElementSibling==null||/undefined|NaN/.test(main.textContent))throw Error('Проверьте вёрстку '+main.parentElement.id+' · '+main.offsetHeight);
    }
    return document.querySelectorAll('article').length;
   },data);
   const bytes=await page.pdf({preferCSSPageSize:true,printBackground:true,outline:true,tagged:true,timeout:120000});
   if((bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length!==count)throw Error('Разрыв страницы при печати');
   fs.writeFileSync(file,bytes);
   console.log('machine-guide.pdf',count,'страниц,',bytes.length,'байт');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
