'use strict';
// From the repository root: node scripts/manual.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const local = name => path.join(root,name);
const esc = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const format = n => n.toLocaleString('ru-RU',{maximumFractionDigits:8});
const pad = n => String(n).padStart(2,'0');
const each = (rows,f) => rows.map(f).join('');
const groups = rows => [...new Set(rows.map(r=>r.group))].map(group=>[group,rows.filter(r=>r.group===group)]);
function chunk(rows,max) {
  const pages=Math.ceil(rows.length/max);
  return Array.from({length:pages},(_,i)=>rows.slice(Math.round(i*rows.length/pages),Math.round((i+1)*rows.length/pages)));
}
const anchor = (id,title) => `<a href="#${esc(id)}">${title}</a>`;
const link = (url,title) => `<a href="${esc(url)}" rel="noreferrer" target="_blank">${esc(title)}</a>`;
const heading = (tag,title) => `<div class="over">${esc(tag)}</div><h2>${esc(title)}</h2>`;
const blurb = (label,text) => `<div class="brief"><h4>${esc(label)}</h4><p>${esc(text)}</p></div>`;
const key = (name,text) => `<p><b>${esc(name)}</b> · ${esc(text)}</p>`;
const line = (l,r) => `<div class="bi"><div lang="en">${esc(l)}</div><div>${esc(r)}</div></div>`;
const colTitle = (a,b) => `<div class="bi labels"><div>${esc(a)}</div><div>${esc(b)}</div></div>`;
const catalog = rows => rows ? '<table class="catalog">'+each(rows,(row,i)=>{
 const cell=i?'td':'th';
 return '<tr>'+each(row,value=>'<'+cell+'>'+esc(value)+'</'+cell+'>')+'</tr>';
})+'</table>':'';
const styles = `
@page{size:A4;margin:0}
:root{--blue:#5a43c7;--dark:#21263f;--muted:#555f76;--pale:#f1eeff;--border:#d8ddeb;--green:#076e5d}
*{box-sizing:border-box}
body{background:#e8ebf1;color:var(--dark);font:15px/1.42 Arial,"Liberation Sans",sans-serif;margin:0}
h1,h2,h3,h4,p,ol,ul,figure,blockquote{margin:0}
p+p{margin-top:.44em}
h1,h2,h3,h4{line-height:1.17;letter-spacing:-.023em}
h2{font-size:1.92em;margin:.17em 0 .48em}
h3{font-size:1.29em;margin-bottom:.45em}
h4{font-size:1em;margin-bottom:.22em;color:var(--blue)}
a{color:var(--blue);text-decoration:none}
a:hover{text-decoration:underline}
a:focus-visible{outline:2px solid var(--blue)}
svg,img{display:block;max-width:100%}
.catalog{margin:.4em 0 .85em;border-collapse:collapse;width:100%;font-size:.88em;text-align:left}
.catalog th,.catalog td{padding:.18em .4em;border-bottom:1px solid var(--border)}
.catalog th{color:var(--blue);background:var(--pale)}
li+li{margin-top:.28em}
ol{padding-left:1.55em}
li::marker{color:var(--blue);font-weight:bold}
.sheet{box-sizing:border-box;width:210mm;height:296.6mm;margin:23px auto;position:relative;background:#fff;padding:11mm 15mm 10mm;box-shadow:0 7px 28px #31376814;
 display:grid;grid-template-rows:9mm 1fr 8mm;gap:5mm;break-after:page;break-inside:avoid}
.sheet:last-child{break-after:auto}
.sheet>header,.sheet>footer{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--muted);gap:14px}
.sheet>header{border-bottom:1px solid var(--border);padding-bottom:9px}
.sheet>footer{border-top:1px solid var(--border);padding-top:11px}
.sheet>footer span{color:var(--dark);font-variant-numeric:tabular-nums}
.brand{font-weight:800;font-size:1.24em;letter-spacing:-.035em;color:var(--dark)}
.brand b{color:var(--blue)}
.content{min-height:0;min-width:0}
.over{font-weight:700;color:var(--blue);letter-spacing:.085em;text-transform:uppercase;font-size:.78em}
.hero{background:#eeeaff}
.hero .brand{font-size:1.7em}
.hero h1{font-size:4.45em;letter-spacing:-.055em;line-height:1.02;margin:.33em 0}
.hero p.lead{font-size:1.33em;max-width:30em;color:#414570}
.hero .over{font-size:.9em}
.hero .loader-drawing{width:94%;margin:.4em auto .8em}
.hero .summary{display:grid;grid-template-columns:1fr 1fr 1fr;gap:.8em;border-top:1px solid #c7bff5;padding-top:1.4em}
.summary strong{font-size:2.55em;display:block;line-height:1.05;letter-spacing:-.05em;color:var(--blue)}
.summary p{margin-top:.35em}
.hero .begin{margin-top:1.6em;color:#fff;background:var(--blue);display:inline-block;border-radius:8px;padding:.76em 1.3em;font-weight:700}
.call{background:var(--pale);padding:.9em 1.1em;border-radius:.55em;margin:.9em 0}
.note{background:#fff5df;border-left:4px solid #e5aa3f;color:#573d1c}
.garage-plate small{display:block;color:var(--muted)}.garage-plate svg{max-height:21em;margin:1em auto}.garage-plate .bi{grid-template-columns:1fr 2fr}.plate-img{max-height:32em;margin:1em auto}.contents a{display:flex;gap:1em;align-items:center;font-size:1.03em;border-top:1px solid var(--border);padding:.52em 0;font-weight:bold;color:var(--dark)}
.contents a span{color:var(--blue)}
.contents a b{margin-left:auto}
.contents .desc{display:block;font-size:.81em;font-weight:400;color:var(--muted);margin-top:.12em}
.idx{display:grid;grid-template-columns:1fr 1fr;gap:1em 2.4em}
.idx h3{font-size:1em;color:var(--blue);margin:.75em 0 .27em}
.idx a{display:flex;align-items:baseline;color:var(--dark);border-bottom:1px dotted var(--border);font-size:.96em;gap:.5em;padding:.24em 0}
.idx a b{margin-left:auto;font-weight:600;color:var(--blue)}
.intro{font-size:1.13em;font-weight:600;margin:.3em 0 .75em}
.brief{margin:.77em 0}
.artbox{display:grid;grid-template-columns:1fr 10em;gap:1.35em;align-items:center;margin:.65em 0}
.circuit svg{height:11.5em;margin:.6em auto}
.artbox svg{height:6em;margin:auto}
.artbox a{text-align:center;font-size:.86em}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:1.25em}
:nth-child(1 of .pair){margin-top:.5em}
.en{color:var(--blue);font-weight:bold}
.question{padding-top:.65em;border-top:1px solid var(--border);margin-top:.6em}
.question h4{color:var(--dark);margin:0 0 .3em}
.choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2em;font-size:.94em}
.choices b{color:var(--blue)}
.ans{background:#eaf7f3;color:#184338;border-radius:.5em;padding:.76em 1em;margin-top:.9em;font-size:.93em}
.ans h4{color:var(--green)}
.ref{font-size:.86em;color:var(--muted);margin-top:1em}
.half+.half{border-top:1px solid var(--border);padding-top:1.35em;margin-top:1.35em}
.half h2{font-size:1.55em;margin-bottom:.35em}
.half .brief{margin:.52em 0}
.part{display:grid;grid-template-columns:12.5em 1fr;gap:1.3em;align-items:start}
.part img,.part svg{width:100%;height:8.7em;object-fit:contain;margin:.4em 0}
.part svg{border-radius:.5em;background:#f3f5fb}
.part figcaption{font-size:.77em;line-height:1.36;color:var(--muted)}
.part h2{margin-bottom:0}
.part .en{margin-bottom:.45em}
.math svg{height:auto;max-height:10em;margin:auto}
.math .call{margin:.52em 0;padding:.65em .85em}
.math ol{font-size:.95em}
.math .diagram{display:grid;grid-template-columns:.82fr 1fr;align-items:center;gap:.8em;margin:.55em 0}
.table{font-size:.91em;margin:.6em 0}
.table>div,.bi,.entry{display:grid;border-bottom:1px solid var(--border);padding:.5em .32em;gap:1em;align-items:start;grid-template-columns:1fr 1fr}
.table>div{grid-template-columns:1.1fr 1fr 1fr}
.table b,.entry b{color:var(--dark)}
.table small{display:block;color:var(--muted);font-size:.9em}
.labels{color:var(--blue);background:var(--pale);font-weight:bold}
.hydro>div{grid-template-columns:1.3fr 1fr 1fr}
.entry{grid-template-columns:1fr 1.65fr 1.65fr;padding:.67em .28em}
.entry small{display:block;color:var(--blue);font-size:.92em}
.vocab .bi{grid-template-columns:1fr 1.4fr;gap:1.5em;padding:.43em .32em;line-height:1.32}
.vocab b,.vocab span{display:block}
.vocab span{color:var(--muted)}
.block{margin-top:1em}
.block h3{color:var(--blue)}
.block .bi{font-size:.93em;padding:.34em .25em}
blockquote{background:var(--pale);padding:.75em 1em;border-left:4px solid var(--blue);margin:.7em 0;font-size:1.03em}
.source{border-top:1px solid var(--border);padding:.85em 0}
.source a{overflow-wrap:anywhere;font-size:.9em;text-decoration:underline}
.source h3{font-size:1em;margin:0}
.source small{font-size:.88em;color:var(--muted)}
nav{background:#222641;color:white;z-index:5;position:sticky;top:0;padding:10px 16px;display:flex;gap:24px;align-items:center;justify-content:center;flex-wrap:wrap}
nav a{font-size:14px;color:#fff}
nav button{cursor:pointer;color:var(--dark);border:0;background:white;border-radius:5px;padding:6px 12px}
@media screen{html{scroll-padding-top:65px}}
@media screen and (max-width:820px){
 nav{gap:8px 13px}nav a{font-size:12px}
 .sheet{width:100%;height:auto;display:block;padding:22px;overflow-wrap:anywhere;font-size:15px!important}
 .content{margin:22px 0}
 .hero h1{font-size:2.8em}.hero .summary{font-size:12px}
 .idx,.part,.choices,.artbox,.math .diagram{grid-template-columns:1fr}
 .part img,.part svg{height:11em}
 .entry{grid-template-columns:.8fr 1fr 1fr;font-size:.84em}
 .table{font-size:.82em}
}
@media print{
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body{background:#fff}
 nav{display:none}
 .sheet{margin:0;box-shadow:none}
}
`;

function compose(d) {
  const {lessons,atlasItems,mathTopics,diagnosticCases,handbook,vocabulary,englishPrint,resources,readings,experiments}=d;
  const pages=[], chapters=[];
  let current;
  function add(id,content,kind='',label=current?.title) {
    pages.push({id,content,kind,label,n:pages.length+1});
    return pages.at(-1);
  }
  function chapter(id,title,desc) {
    current={id,title,desc,n:pages.length+1};
    chapters.push(current);
  }
  function picture(part) {
    const p=part.photo;
    return `<figure>${part.svg}${p?`<img src="${p.src}" alt="${esc(p.caption)}"><figcaption><b>${esc(p.caption)}</b><br>${link(p.url,'Wikimedia Commons')} · ${esc(p.author)} · ${p.licenseUrl?link(p.licenseUrl,p.license):esc(p.license)}</figcaption>`:''}</figure>`;
  }
  const choices=items=>`<div class="choices">${each(items,(v,k)=>`<div><b>${'АБВГД'[k]}</b>  ${esc(v)}</div>`)}</div>`;
  const pageByID=id=>pages.find(p=>p.id===id)?.n;
  const entry=(id,title)=>anchor(id,`${esc(title)}<b>${pageByID(id)}</b>`);
  const illustration=part=>`<a href="#atlas-${part.id}">${part.svg}${esc(part.ru)} ↗</a>`;
  const source=id=>resources.find(r=>r.id===id);
  const part=id=>atlasItems.find(p=>p.id===id);
  const sourceRef=r=>r?`<div class="ref">К чтению · ${anchor('src-'+r.id,esc(r.title))}</div>`:'';
  const overview=add('cover',`<div class="over">Грузовики и строительная техника</div>
    <h1>Практикум<br>механика</h1><p class="lead">От устройства машины до поиска неисправности. Расчёты, схемы и английский для мастерской.</p>
    ${d.drawing}
    <div class="summary">
      <div><strong>${lessons.length}</strong><p>Уроки с самопроверкой</p></div>
      <div><strong>${atlasItems.length}</strong><p>Схемы узлов и деталей</p></div>
      <div><strong>${vocabulary.length}</strong><p>Слова и выражения</p></div>
    </div><a class="begin" href="#contents">Открыть содержание →</a>`,'hero','13 декабря 2026');
  const contents=add('contents','','','Навигация');
  chapter('course','Уроки механика',`${lessons.length} уроков · ${lessons.reduce((n,l)=>n+l.quiz.length,0)} вопросов и объяснения ответов`);
  const subjectGroups=groups(lessons);
  const indexes=chunk(subjectGroups,7).map((set,i)=>({page:add(i?'course-'+i:'course',''),set}));
  lessons.forEach((l,i)=>{
    const art=part(l.figure);
    const answers=[];
    const questions=each(l.quiz,(q,j)=>{
      // Rotate choices deterministically so the key remains reproducible.
      const shift=(i+j*2+Math.floor(i/5))%q.options.length;
      const reordered=q.options.slice(shift).concat(q.options.slice(0,shift));
      const pos=(q.correct-shift+q.options.length)%q.options.length;
      if(!reordered[pos])throw Error('Missing answer for '+l.id);
      answers.push(key((j+1)+' · '+'АБВГД'[pos],q.why));
      return `<div class="question"><h4>${j+1}. ${esc(q.q)}</h4>${choices(reordered)}</div>`;
    });
    add('lesson-'+l.id,`${heading('Урок '+pad(i+1)+'  /  '+l.group,l.title)}
      <p class="intro">${esc(l.simple)}</p>
      ${l.circuit?`<p>${esc(l.theory)}</p><div class="circuit">${l.circuit}</div>`:art?`<div class="artbox"><p>${esc(l.theory)}</p>${illustration(art)}</div>`:`<p>${esc(l.theory)}</p>`}
      <div class="call"><h4>В мастерской</h4>${esc(l.example)}</div>
      ${blurb('Практическая задача',l.practice)}
      <div class="brief"><span class="en" lang="en">${esc(l.en)}</span> · ${esc(l.ru)}</div>
      <h3>Самопроверка</h3>${questions}
      <div class="ans"><h4>Ответы и объяснения</h4>${answers.join('')}${l.worked?key('Практическая задача',l.worked):''}</div>
      ${sourceRef(source(l.ref))}`,'lesson',l.group);
  });
  for (const {page,set} of indexes){
    page.content=heading('Уроки механика','Темы занятий')+
      `<p>Сначала прочитайте пример и предложите решение. Прикройте блок ответов и проверьте себя по вопросам в конце урока.</p>
       <div class="idx">${each(chunk(set,Math.ceil(set.length/2)),column=>`<div>${each(column,([g,ls])=>`<h3>${esc(g)}</h3>${each(ls,l=>entry('lesson-'+l.id,l.title))}`)}</div>`)}</div>`;
  }

  chapter('atlas','Атлас деталей',`${atlasItems.length} схем · ${atlasItems.filter(p=>p.photo).length} фотографий с указанием авторов`);
  chunk(atlasItems,2).forEach((set,i)=>add(i?'atlas-page-'+i:'atlas',each(set,p=>`<article id="atlas-${p.id}" class="half part">
     ${picture(p)}<div>${heading(p.group,p.ru)}<p class="en" lang="en">${esc(p.en)}</p><p>${esc(p.purpose)}</p>
     ${blurb('Где искать',p.where)}${blurb('Как отличить',p.compare)}${blurb('На что смотреть',p.check)}</div></article>`)));

  chapter('plates','Фотографии узлов',`Снимки с заданиями и разбором · ${d.extraPhotos.length}`);
  d.extraPhotos.forEach((p,i)=>add(i?'plate-'+i:'plates',heading('Фото '+pad(i+1)+'  /  '+p.en,p.title)+
    '<img class="plate-img" alt="'+esc(p.title)+'" src="'+p.src+'"><p class="ref">'+esc(p.author)+' · '+link(p.url,'Wikimedia Commons')+' · '+link(p.licenseUrl,p.license)+'</p>'+
    blurb('На что обратить внимание',p.caption)+'<div class="call">'+esc(p.question)+'</div><div class="ans">'+key('Разбор',p.answer)+'</div>'));
  chapter('garage','Гараж',`Схемы техники и механизмов · ${d.garagePrint.length} · Отметки на схемах · ${d.garagePrint.reduce((s,g)=>s+g.parts.length,0)}`);
  d.garagePrint.forEach((g,i)=>add(i?'machine-'+i:'garage',heading('Схема '+pad(i+1),g.title)+
    '<p>Прикройте таблицу и назовите узлы по номерам. Схема упрощённая, расположение зависит от модели.</p>'+g.svg+
    each(g.parts,(p,j)=>'<div class="bi"><div><b>'+(j+1)+'. '+esc(p.ru)+'</b><small lang="en">'+esc(p.en)+'</small></div><div>'+esc(p.description)+'</div></div>'),'garage-plate'));
  chapter('workshop','Поиск неисправностей',`${diagnosticCases.length} учебных карт · ${diagnosticCases.reduce((n,c)=>n+c.variants.length,0)} разборов с показаниями`);
  diagnosticCases.forEach((c,i)=>c.variants.forEach((v,k)=>{
    const rows=each(c.checks,(test,j)=>`<div>
      <div><b>${j+1}. ${esc(test.name)}</b><small>${esc(test.tool)}</small></div>
      <div>${esc(v.results[j])}</div><div>${esc(test.why)}</div></div>`);
    add(!i&&!k?'workshop':'job-'+c.id+'-'+k,`${heading('Карта '+pad(i+1)+' · Случай '+(k+1)+'  /  '+c.area,c.title)}
      <p class="intro">${esc(v.complaint)}</p>
      <div class="call note">${key('Безопасность',c.safety)}</div>
      ${blurb('Учебные условия · '+c.model,c.doc)}
      ${catalog(c.table)}
      <div class="table"><div class="labels"><div>Проверка и инструмент</div><div>Показания</div><div>Зачем проверяем</div></div>${rows}</div>
      <p><b>Ваша задача.</b> Найдите причину и назовите номера проверок, которые подтверждают вывод. ${esc(v.question)}</p>
      <div class="ans"><h4>${esc(v.cause)}</h4>${key('Проверки '+v.proof.map(n=>n+1).join(', '),v.explanation)}
        ${key('Ответ',v.answer)}${key('Действие',v.action)}${key('Контроль',v.control)}</div>
      <p class="ref"><b>Другая версия · ${esc(c.extra)}.</b> ${esc(c.wrong)}</p>`,'case','Поиск неисправностей · Учебные значения');
  }));

  chapter('math','Расчёты механика',`Темы с примерами и пошаговым решением · ${mathTopics.length}`);
  chunk(mathTopics,2).forEach((set,i)=>add(i?'math-'+i:'math',each(set,t=>{
    const task=t.tasks[0];
    const steps=`<ol>${each(task.steps,s=>`<li>${esc(s)}</li>`)}</ol>`;
    return `<article class="half math">${heading(t.group,t.title)}
      <p>${esc(t.theory)}</p><div class="call">${esc(t.rule)}</div>
      ${blurb('Задача',task.question)}
      ${task.diagram?`<div class="diagram">${task.diagram}${steps}</div>`:steps}
      <div class="ans"><b>Ответ · ${format(task.answer)} ${esc(task.unit)}</b></div></article>`;
  })));

  chapter('hydro','Опыты с гидроцилиндром',`${experiments.length} пар расчётных режимов · Давление, расход и скорость`);
  chunk(experiments,2).forEach((set,i)=>add(i?'hydro-'+i:'hydro',each(set,({name,prompt,options,answer,reason,a,b})=>{
    const labels=['Расход, л/мин','Диаметр, мм','Нагрузка, кН','Предел, бар','Давление, бар','Скорость, мм/с','Через клапан, л/мин'];
    return `<article class="half">${heading('Идеальная модель без потерь',name)}
      <p>${esc(prompt)}</p>
      <div class="table hydro"><div class="labels"><div>Параметр</div><div>Режим 1</div><div>Режим 2</div></div>
      ${each(labels,(l,j)=>`<div><div>${l}</div><div>${format(a[j])}</div><div>${format(b[j])}</div></div>`)}</div>
      ${choices(options)}
      <div class="ans">${key(options[answer],reason)}</div></article>`;
  })));

  chapter('bench','Гидросхемы и потери',`Задания на сравнение двух режимов · ${d.benchPrint.length}`);
  chunk(d.benchPrint,3).forEach((items,i)=>add(i?'bench-'+i:'bench',heading('Гидролаборатория','Как меняется режим')+
    '<p>Показания разделены косой чертой. Сначала три давления в барах (насос, полость, необходимое для движения), затем два расхода в л/мин (за вставкой, переток), скорость в мм/с и мощности в кВт (насос, шток).</p>'+
    each(items,t=>'<div class="block"><h3>'+esc(t.title)+'</h3><p>'+esc(t.task)+'</p>'+key('До',t.before)+key('После',t.after)+'<div class="ans">'+key(t.answer,t.why)+'</div></div>')));
  chapter('handbook','Справочник узлов',`${handbook.length} терминов · Назначение, расположение и отличия`);
  const dictionary=(rows,id,size,template)=>{
    groups(rows).forEach(([g,terms],n)=>{
      chunk(terms,size).forEach((set,i)=>add(n||i?id+'-'+n+'-'+i:id,heading(current.title,g)+template(set),id==='dictionary'?'vocab':'terms'));
    });
  };
  dictionary(handbook,'handbook',9,set=>`<div class="entry labels"><div>Термин</div><div>Что делает и где искать</div><div>Как отличить</div></div>
    ${each(set,row=>`<div class="entry"><div><b>${esc(row.ru)}</b><small lang="en">${esc(row.en)}</small></div>
      <div>${esc(row.description)} ${esc(row.location)}</div><div>${esc(row.compare)}</div></div>`)}`);

  const {topics,reports,dialogs}=englishPrint;
  chapter('english','Английский в мастерской',`${topics.length} тем · ${dialogs.length} диалогов · ${reports.length} отчётов`);
  chunk(topics,3).forEach((set,i)=>add(i?'english-'+i:'english',heading('Английский в мастерской','Грамматика в примерах')+
    each(set,t=>`<div class="block"><h3 lang="en">${esc(t.title)}</h3><p>${esc(t.rule)}</p>
    ${each(t.examples,row=>line(row.en,row.ru))}</div>`)));
  chunk(dialogs,12).forEach((set,i)=>add('dialogs-'+i,heading('Английский в мастерской','Рабочие диалоги')+
    colTitle('English','По-русски')+each(set,row=>line(row.en,row.ru))));
  chunk(reports,4).forEach((set,i)=>add('reports-'+i,heading('Английский в мастерской','Отчёты о событиях')+
    each(set,row=>`<div class="block"><h3>${esc(row.title)}</h3>${line(row.en,row.ru)}</div>`)));

  chapter('a2','Шаг к A2',`Порядок слов, времена и союзы · ${d.a2Print.length} тема`);
  chunk(d.a2Print,3).forEach((set,i)=>add(i?'a2-'+i:'a2',heading('Английский в мастерской','От фразы к рассказу')+
    '<p>Закройте английскую колонку и переведите три фразы по памяти. Измените время, предмет или причину в своём примере.</p>'+
    each(set,t=>'<div class="block"><h3>'+esc(t.title)+'</h3><p>'+esc(t.rule)+'</p>'+each(t.examples,row=>line(row.en,row.ru))+'</div>')));
  chunk(Object.entries(d.shiftReports),2).forEach((set,i)=>add('shift-'+i,heading('Союзы и времена','Передача смены')+
    '<p>Сообщите мастеру результат диагностики, используя указанный союз. Сверьте собственную версию с примером.</p>'+
    each(set,([id,rows])=>'<div class="block"><h3>'+esc(({mechanics:'Механика',engine:'Двигатель',hydraulics:'Гидравлика',transmission:'КПП'})[id])+'</h3>'+each(rows,([join,ru,en])=>line(join+' · '+ru,en))+'</div>')));
  add('croatian',heading('Работа в Хорватии','Фразы в мастерской')+'<p>В репликах от первого лица дан мужской вариант. Попробуйте закрыть правую колонку и произнести оба перевода.</p>'+
    each(d.croatian,([ru,hr,en])=>'<div class="bi"><div>'+esc(ru)+'</div><div><b lang="hr">'+esc(hr)+'</b><br><span lang="en">'+esc(en)+'</span></div></div>'));
  chapter('dictionary','Англо-русский словарь',`${vocabulary.length} слов и выражений с примерами · ${groups(vocabulary).length} тематических групп`);
  dictionary(vocabulary,'dictionary',17,set=>colTitle('Слово и перевод','Пример употребления')+
    each(set,row=>`<div class="bi"><div><b lang="en">${esc(row.en)}</b><span>${esc(row.ru)}</span></div>
      <div><span lang="en">${esc(row.example)}</span>${esc(row.translation)}</div></div>`));

  chapter('reading','Читаем техническую литературу',`${readings.length} фрагмента с переводом, примером и вопросом`);
  readings.forEach((r,i)=>{
    const p=part(r.part),src=source(r.source);
    add(i?'reading-'+i:'reading',`${heading('Разбор '+pad(i+1),r.title)}
      <blockquote><p class="intro" lang="en">«${esc(r.quote)}»</p>
      <p>${esc(r.ru)}</p><p class="ref">${link(src.url,src.title)}</p></blockquote>
      <div class="part">${picture(p)}<div>${blurb('Простыми словами',r.explain)}
      ${blurb('Пример',r.example)}${anchor('atlas-'+p.id,esc(p.ru)+' в атласе →')}</div></div>
      <div class="call">${blurb('Попробуйте решить',r.question)}</div>
      <div class="ans">${key('Ответ · '+format(r.answer),r.why)}</div>
      ${sourceRef(src)}`);
  });
  chapter('sources','Источники и руководства',`Подборка литературы · ${resources.length} ссылок и рекомендации по чтению`);
  chunk(resources,6).forEach((set,i)=>add(i?'sources-'+i:'sources',heading('Литература','Источники и руководства')+
    '<p class="brief">Для перехода к внешним материалам понадобится интернет. Доступ к некоторым изданиям ограничен.</p>'+
    each(set,r=>`<div class="source" id="src-${r.id}"><h3>${esc(r.title)}</h3><small>${esc(r.access)}</small>
    <p>${esc(r.start)}</p>${link(r.url,r.url)}</div>`)));


  chapter('practice','Практика под наблюдением','Дневник навыков и карточки для самопроверки');
  chunk(d.practicalSkills,4).forEach((items,i)=>add(i?'practice-'+i:'practice',heading('Дневник практики','Навыки механика')+
    '<p>Оцените с наставником наблюдаемые действия. Выберите ступень — наблюдал, выполнил с помощью или выполнил под наблюдением. Отдельно отметьте работу на стенде и на машине.</p>'+
    each(items,([name,...checks])=>'<div class="block"><h3>'+esc(name)+'</h3><ol>'+each(checks,v=>'<li>'+esc(v)+'</li>')+'</ol><p class="ref">Дата, машина, результат и следующая цель _______________________________________</p></div>')));
  add('study-cards',heading('Повторение','Карточки для самопроверки')+
    '<p>Сформулируйте один вопрос из ошибки, в ответ добавьте объяснение, единицы измерения и свой пример. Закройте ответ. Попытайтесь вспомнить его через десять минут, затем сверьте с записью.</p>'+
    '<div class="call">'+key('Пример','Почему на манометре может быть высокое давление, когда шток уже остановился?')+key('Пояснение','На упоре поршень не перемещается. В режиме разгрузки через предохранительный клапан давление высокое, а подача насоса уходит в бак.')+'</div>'+
    each([1,2,3],i=>'<div class="block"><h3>Вопрос '+i+' _____________________________________________________</h3><p>Мой ответ по памяти ____________________________________________________________</p><p>Где ошибся _____________________________________________________________________</p><p>Проверенный ответ и пример ___________________________________________________</p><p>Источник и дата повтора _________________________________________________________</p></div>')+
    '<p>После верного ответа увеличивайте интервал. В тренажёре предусмотрены 1, 3, 7, 14, 30 и 60 дней. После ошибки возвращайтесь к вопросу раньше. Это пример расписания.</p><p class="ref">'+link('https://doi.org/10.1111/j.1467-9280.2006.01693.x','Roediger и Karpicke, 2006')+' · '+link('https://doi.org/10.1037/0033-2909.132.3.354','Cepeda и соавторы, 2006')+'</p>');
  contents.content=heading('Механик.лаб · Учебное издание','Содержание')+'<div class="contents">'+each(chapters,(item,i)=>anchor(item.id,'<span>'+pad(i+1)+'</span><div>'+esc(item.title)+'<div class="desc">'+esc(item.desc)+'</div></div><b>'+item.n+'</b>'))+'</div><div class="call note">Рабочие данные в задачах относятся к учебным моделям. На реальной машине сверяйте процедуру, оснащение и пределы с документацией её исполнения. Практические навыки подтверждаются под наблюдением.</div>';
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Практикум механика · Механик.лаб</title><style>'+styles+'</style></head><body><nav>'+anchor('contents','Содержание')+anchor('course','Уроки')+anchor('atlas','Атлас')+anchor('workshop','Диагностика')+anchor('dictionary','Словарь')+'<button onclick="window.print()">Печать</button></nav>'+
    each(pages,p=>'<section id="'+p.id+'" class="sheet '+p.kind+'"><header><span class="brand">механик<b>.лаб</b></span><span>'+esc(p.label)+'</span></header><div class="content">'+p.content+'</div><footer>'+anchor('contents','К содержанию ↑')+'<span>'+p.n+' / '+pages.length+'</span></footer></section>')+'</body></html>';
}
async function generate(){
 const {open}=require('./browser.cjs');
 const {browser,page,errors}=await open();
 try{
 const data=await page.evaluate(()=>({
   lessons:lessons.map(l=>({...l,figure:figureFor(l),circuit:printCircuit(l.id),ref:lessonSource(l).id})),
   atlasItems:atlasItems.map(p=>({...p,svg:partArt(p.id)})),mathTopics,diagnosticCases,handbook,vocabulary,englishPrint,resources,readings,practicalSkills,garagePrint,extraPhotos,benchPrint,a2Print,croatian,shiftReports:handover.reports,
   drawing:loaderDrawing(),experiments:labExperiments.map(([name,prompt,options,answer,reason,start,finish])=>{
     function model(args,end){const [flow,diameter,load,relief]=args,c=calculateHydraulics({flow,diameter,load,relief},end);return [...args,c.pressure,c.speed,c.bypass]}
     return {name,prompt,options,answer,reason,a:model(start,false),b:model(finish==='end'?start:finish,finish==='end')};
   })
 }));
 if(errors.length)throw Error(errors.join('; '));
 for(const p of data.extraPhotos)p.src='data:image/jpeg;base64,'+fs.readFileSync(local(p.src)).toString('base64');
 for(const p of data.atlasItems)if(p.photo)p.photo.src='data:image/jpeg;base64,'+fs.readFileSync(local(p.photo.src)).toString('base64');
 await page.emulateMedia({media:'print'});
 const book=compose(data);
 await page.setContent(book,{waitUntil:'load',timeout:60000});
 const result=await page.evaluate(async()=>{
   await document.fonts.ready;
   await Promise.all([...document.images].map(img=>img.decode()));
   const sheets=[...document.querySelectorAll('.sheet')];
   const missing=[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash);
   const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);
   const sizes=[];const bad=[];
   for(const sheet of sheets){
     const content=sheet.querySelector('.content');
     let px=15;
     while((content.scrollHeight>content.clientHeight+1||content.scrollWidth>content.clientWidth+1)&&px>10){px-=.25;sheet.style.fontSize=px+'px'}
     sizes.push(px);
     if(content.scrollHeight>content.clientHeight+2||content.scrollWidth>content.clientWidth+2||!content.textContent.trim())bad.push([sheet.id,content.scrollHeight,content.clientHeight]);
   }
   return {count:sheets.length,missing,duplicates:ids.filter((v,i)=>ids.indexOf(v)!==i).slice(0,12),bad,min:Math.min(...sizes),small:sizes.filter(n=>n<12).length}
 });
 console.log(result);
 if(result.bad.length||result.missing.length||result.duplicates.length)throw Error('Ошибка вёрстки или навигации учебника');
 fs.writeFileSync(local('manual.html'),await page.content());
 await page.pdf({path:local('manual.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true,timeout:120000});
 } finally {await browser.close()}
}
generate().catch(e=>{console.error(e);process.exitCode=1});
