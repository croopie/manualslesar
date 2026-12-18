(() => {
'use strict';
const {get,set,icon,download,esc,snapshot,prefix,cache}=Lab;
const skills=window.practicalSkills=[
 ['Подобрать документ для машины','Найти модель и серийный номер машины и двигателя.','Подтвердить применимость документа, дату редакции и диапазон номеров.','Пересказать условия одной проверки и показать их в разделе руководства.'],
 ['Подготовить рабочее место','Указать опасные зоны, остаточное давление и возможное движение узлов.','С наставником проверить изоляцию источников энергии и необходимые опоры.','Назвать условия, при которых работа должна быть остановлена.'],
 ['Выбрать запасную часть','Назвать деталь на машине и отдельно по-русски и по-английски.','Объяснить назначение и признаки отличия от похожей детали.','Обосновать номер по каталогу и проверить возможную замену номера.'],
 ['Измерить размер','Выбрать измерительный инструмент и оценить его точность.','Проверить ноль и прочитать шкалу с единицами.','Сравнить два измерения с допустимым диапазоном на чертеже.'],
 ['Подготовить резьбовое соединение','Различить диаметр резьбы, шаг и размер ключа.','Найти требования к состоянию резьбы, крепежу и порядку затяжки.','Выполнить разрешённую операцию под наблюдением, записать результат.'],
 ['Разобрать электрическую неисправность','Проследить по схеме питание, управление, нагрузку и обратный путь.','Обосновать измерение и режим с нагрузкой.','Сравнить потери по участкам и подтвердить результат повторной проверкой.'],
 ['Проверить систему двигателя','Уточнить, когда и при каком режиме появляется симптом.','Сопоставить причины со стороны топлива, воздуха, смазки или охлаждения.','Выбрать разрешённую проверку, которая позволяет исключить одну из версий.'],
 ['Понять потерю скорости или усилия','Показать путь жидкости на схеме, найти ограничение давления.','Сопоставить скорость с расходом, а усилие с давлением и площадью.','Сравнить факты до и после устранения причины в одинаковом режиме.'],
 ['Разобрать предупреждение тормозов','Распознать критическое предупреждение и передать запрет эксплуатации.','Различить контуры и накопители энергии по схеме.','С участием специалиста оформить результаты предусмотренных проверок.'],
 ['Локализовать шум ходовой части','Уточнить зависимость от скорости, передачи, поворота и нагрузки.','Показать путь передачи момента и выбрать разделяющую проверку.','Сопоставить зазор или люфт с документом машины.'],
 ['Сдать диагностический отчёт','Записать жалобу, условия, возможные причины и проверяемый прогноз.','Отделить измеренные значения от интерпретации и отметить неопределённость.','Доказать, что симптом исчез в исходных условиях, перечислить остаточные риски.'],
 ['Объясниться с мастером на английском','Понять просьбу на слух и уточнить незнакомую часть команды.','Назвать узел, симптом, обстоятельства и результат проверки.','Отличить I think от I checked и попросить повторить важные числа.']
];
const states=['Ещё не выполнял','Наблюдал работу','Выполнил с помощью','Выполнил самостоятельно под наблюдением'];
const validKeys=['orientation','certPractice','fieldLog','pro','campaign','career','damage','coach','memo','exam','garage','bench','a2','times','english','math','lessons','diagnostics','atlas','hydraulics','readings','practice'];
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const isInt=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
const list=(v,ok)=>Array.isArray(v)&&v.every(ok);
const safeTree=(v,depth=0)=>depth<15&&(v===null||['boolean','string'].includes(typeof v)||Number.isFinite(v)||(typeof v==='object'&&Object.keys(v).every(k=>!['__proto__','constructor','prototype'].includes(k)&&safeTree(v[k],depth+1))));
function validData(d){
 if(!obj(d)||!safeTree(d)||Object.keys(d).some(k=>!validKeys.includes(k)))return false;
 for(const k of Object.keys(d))if(!['readings','hydraulics'].includes(k)&&!obj(d[k]))return false;
 if('hydraulics'in d&&!list(d.hydraulics,x=>isInt(x,labExperiments.length-1)))return false;
 if('readings'in d&&!list(d.readings,x=>readings.some(r=>r.id===x)))return false;
 for(const [key,item] of Object.entries(d.lessons||{}))if(!obj(item)||!lessons.some(l=>l.id===key)||item.passed!==undefined&&typeof item.passed!=='boolean'||item.due!==undefined&&!Number.isFinite(item.due))return false;
 for(const [key,v] of Object.entries(d.practice||{}))if(!isInt(+key,skills.length-1)||!obj(v)||!isInt(v.stage,3)||typeof v.note!=='string')return false;
 for(const [key,check] of Object.entries({orientation:Orientation.valid,certPractice:ShiftCheck.valid,fieldLog:ProModules.field.validLog,pro:Pro.valid,campaign:Campaign.valid,career:Career.valid,damage:Damage.valid,coach:Coach.valid,memo:Memo.valid,exam:window.validExam,garage:window.validGarage,bench:window.validBench,a2:window.validA2}))if(key in d&&(!check||!check(d[key])))return false;
 if(d.campaign&&d.career?.bays!==4)return false;
 if(d.certPractice&&Object.keys(d.certPractice).length&&!ShiftCheck.allowed(Pro.status(d.pro||{})))return false;
 if(d.math?.series&&(!obj(d.math.series)||!Object.entries(d.math.series).every(([id,r])=>mathTopics.some(t=>t.id===id)&&list(r,v=>isInt(v,9)&&v>=7)&&r.length<=3&&new Set(r).size===r.length)))return false;
 if('times'in d&&!studyTime.valid(d.times))return false;
 const en=d.english;
 if(en){
 for(const key of ['grammar','build','write','listen','read','reports','requests','stars','cards','requestChoice','requestWrite','reportSolo','assistedUntil'])if(key in en&&!obj(en[key]))return false;
 if(Object.values(en.cards||{}).some(v=>!obj(v)||!isInt(v.level,4)||!Number.isFinite(v.due)))return false;
 }
 if(d.atlas&&['seen','errors'].some(k=>!list(d.atlas[k],id=>atlasItems.some(p=>p.id===id))))return false;
 if(d.math&&(!list(d.math.passed,id=>mathTopics.some(t=>t.id===id))||!list(d.math.solved,v=>typeof v==='string')||!obj(d.math.current)||!obj(d.math.tests)))return false;
 for(const [id,x] of Object.entries(d.diagnostics||{})){
 if(!diagnosticCases.some(c=>c.id===id)||!obj(x)||!list(x.passed,v=>isInt(v,1))||!Array.isArray(x.runs))return false;
 for(const run of x.runs){if(run==null)continue;
 if(!isInt(run.step,3)||!obj(run.choices)||!list(run.mistakes,v=>typeof v==='string')||!list(run.tools,t=>list(t,v=>isInt(v,4)))||run.tools.length!==5)return false;
 if(['order','seen','evidence','cause','answer','action','control'].some(k=>!list(run[k],v=>isInt(v,4))))return false;
 }
 }
 return true;
}
function backup(){return {format:'mechanic-lab',version:3,created:new Date().toISOString(),data:snapshot()}}
function parseBackup(text){
 if(text.length>4000000)throw Error('Слишком большой файл.');
 let b;try{b=JSON.parse(text)}catch{throw Error('Не удалось прочитать JSON. Выберите файл резервной копии обучения.')}
 if(b?.format!=='mechanic-lab'||b.version!==3||!Number.isFinite(Date.parse(b.created))||!validData(b.data))throw Error('Файл не прошёл проверку структуры. Текущий прогресс сохранён.');
 return b;
}
function restore(data){
 if(!validData(data))throw Error('Ошибка формата данных.');
 const previous=snapshot();
 const replace=entries=>{validKeys.forEach(k=>localStorage.removeItem(prefix+k));Object.entries(entries).forEach(([k,v])=>localStorage.setItem(prefix+k,JSON.stringify(v)))};
 try{replace(data);cache.clear()}catch(error){replace(previous);throw error}
}
window.backupTools={parseBackup,backup,restore};
window.renderProgress=(root,detail)=>{
 const d=snapshot(),done=Object.values(d.lessons||{}),en=d.english||{},cards=Object.values(en.cards||{}),count=x=>Object.keys(x||{}).length,dx=Object.values(d.diagnostics||{}),pr=d.practice||{},due=lessons.filter(l=>d.lessons?.[l.id]?.due<=Date.now()),stats=[
 ['career',(Career.summary().won+Campaign.summary().won)+' / '+(Career.jobs.length+Campaign.summary().total),'Карьера · испытаний пройдено '+(Career.summary().bays+Campaign.summary().cleared)+' из '+(4+Campaign.chapters.length)],
 ['coach',Object.values(d.coach?.mistakes||{}).filter(x=>!x.fixedAt).length,'Ошибки уроков для разбора','errors'],
 ['coach',d.coach?.attempts||0,'Смешанные экзамены','exam'],
 ['course',done.filter(l=>l.passed).length+' / '+lessons.length,'Уроки с самостоятельной проверкой'],
 ['course',done.filter(l=>l.retained>0&&l.passed).length,'Уроки, которые удалось вспомнить после перерыва'],
 ['workshop',dx.reduce((s,x)=>s+x.passed.length,0)+' / '+diagnosticCases.reduce((s,c)=>s+c.variants.length,0),'Закрытые диагностические ситуации'],
 ['math',(d.math?.passed?.length||0)+' / '+mathTopics.length,'Темы математики с пройденным контролем'],
 ['damage',Damage.summary().passed+' / '+damageAtlas.length,'Фото · распознаны повреждение и нужная проверка'],
 ['atlas',(d.atlas?.best||0)+' %','Лучший полный тест на распознавание узлов'],
 ['hydraulics',(d.hydraulics?.length||0)+' / '+labExperiments.length,'Выполненные опыты на стенде'],
 ['english',cards.filter(c=>c.level>=4).length+' / '+vocabulary.length,'Слова с четырьмя успешными ответами'],
 ['english',count(en.listen)+' / '+count(en.write),'Понятые на слух фразы / написанные фразы'],
 ['library',(d.readings?.length||0)+' / '+readings.length,'Задания по фрагментам книг'],
 ['english',count(en.grammar)+' / '+englishPrint.topics.reduce((n,t)=>n+t.examples.length,0),'Задания по грамматике'],
 ['english',count(en.requestChoice)+' / '+englishPrint.dialogs.length,'Диалоги · выбрал ответ','requests'],
 ['english',count(en.requestWrite)+' / '+englishPrint.dialogs.length,'Диалоги · написал самостоятельно','requests'],
 ['english',count(en.reportSolo)+' / '+englishPrint.reports.length,'Отчёты без подсказок и образца','reports'],
 ['a2',(d.a2?.practice?.length||0)+' / '+a2Print.length*3,'Шаг к A2 · тренировочные упражнения'],
 ['a2',(d.a2?.passed?.length||0)+' / '+a2Print.length*2,'Шаг к A2 · самостоятельное письмо','mix'],
 ['memo',Memo.due().length+' / '+Memo.active().length,'Мои карточки · пора повторить / в работе','review'],
 ['workshop',(d.exam?.passed||0)+' / '+(d.exam?.attempts||0),'Самостоятельная диагностика · зачтено / сдано','exam'],
 ['hydraulics',(d.bench?.passed?.length||0)+' / '+(window.benchExperiments?.length||0),'Опыты с гидросхемами','bench'],
 ['garage',(d.garage?.passed?.length||0)+' / '+(window.garagePrint?.reduce((s,c)=>s+c.parts.length,0)||0),'Узлы, найденные на схемах в гараже','diesel']
 ];
 const time=studyTime.overview();
 root.innerHTML=time.html+Pro.link()+Orientation.link()+'<div class="evidence">'+stats.map(([go,n,k,topic])=>'<button class="panel" data-go="'+go+'" data-detail="'+(topic||'')+'"><strong>'+esc(n)+'</strong><span>'+esc(k)+'</span></button>').join('')+'</div><section class="panel progress-panel"><h2>Что пора повторить</h2><p>Карточек на сегодня — '+Memo.due().length+'. <a href="#memo/review">Открыть мои карточки</a></p><p>Практика английского с учётом прежних версий и подсказок — '+count(en.requests)+' диалогов и '+count(en.reports)+' отчётов. Самостоятельный зачёт учитывается отдельно. Старые зачёты по математике сохранены, новые требуют трёх верных ответов подряд.</p><p>Слов на сегодня — '+cards.filter(c=>c.due<=Date.now()).length+'. Уроков — '+due.length+'. Интервалы повторения уроков — 1, 3, 7, 14 и 30 дней. Чтобы проверить память, откройте назначенную попытку из этого списка до чтения теории.</p><div class="flow-btns"><a class="btn light" href="#english/cards">К карточкам</a>'+due.slice(0,8).map(l=>'<button class="btn" data-go="course" data-detail="review-'+l.id+'">'+esc(l.title)+'</button>').join('')+'</div></section>'+
 `<section class="panel progress-panel" id="backup"><h2>Копия учёбы для другого устройства</h2><p><b>Бортовой журнал с фото хранится отдельно.</b> Для его переноса <a href="#journal/backup">скачайте файл .mljournal</a>. Копия JSON ниже содержит учебные данные, черновики практикума, записи о работе с наставником и личные карточки.</p><p>Личные карточки, дневник и результаты хранятся в этом браузере. Перед обновлением, переименованием или переносом файла скачайте копию. На новом устройстве откройте тот же раздел и выберите сохранённый JSON.</p><div class="flow-btns"><button class="btn primary" id="export-progress">${icon('download',17)} Скачать копию</button><button class="btn" id="report-progress">Учебный отчёт TXT</button><label class="btn" for="import-progress" tabindex="0">Выбрать копию</label><input hidden type="file" accept=".json,application/json" id="import-progress"></div><div id="backup-info" role="status"></div></section>
 <section class="panel progress-panel"><h2>Дневник практики с наставником</h2><p>Для каждого навыка отметьте свою стадию и запишите наблюдаемый результат. Это ваши заметки. Приложение не проверяет реальную работу и не выдаёт допуск.</p><button class="btn light" id="log-download">Скачать дневник и критерии</button>
 ${skills.map(([name,...steps],i)=>`<details class="skill-item"><summary>${i+1}. ${esc(name)}</summary><ul>${steps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul><label>Этап практики<select data-stage="${i}">${states.map((stage,k)=>'<option value="'+k+'" '+(k===(pr[i]?.stage||0)?'selected':'')+'>'+stage+'</option>').join('')}</select></label><label>Условия, результат и замечания наставника<textarea data-note="${i}" maxlength="3500" rows="3" placeholder="Дата, модель, документ, измерения с единицами, что ещё отработать">${esc(pr[i]?.note||'')}</textarea></label></details>`).join('')}</section>`;
 const $=s=>root.querySelector(s);
 time.bind(root);
 function log(){return ['Дневник практики · личные записи ученика','',...skills.flatMap(([title,...criteria],i)=>[title,...criteria.map(c=>'□ '+c),states[pr[i]?.stage||0],pr[i]?.note||'Запись пока не сделана',''])].join('\n')}
 root.querySelectorAll('[data-stage],[data-note]').forEach(el=>el.oninput=()=>{const i=el.dataset.stage??el.dataset.note;pr[i]={stage:+$('[data-stage="'+i+'"]').value,note:$('[data-note="'+i+'"]').value};set('practice',pr)});
 $('#report-progress').onclick=()=>download('mechanic-report.txt',['Механик.лаб · результаты учебных заданий',new Date().toLocaleDateString('ru-RU'),'','Время в занятиях — '+time.total,...stats.map(([,n,k])=>k+' — '+n),'','ПРОЙДЕННЫЕ УРОКИ',...lessons.filter(l=>d.lessons?.[l.id]?.passed).map(l=>l.title),'','ДИАГНОСТИКА',...diagnosticCases.map(c=>c.title+' — '+(d.diagnostics?.[c.id]?.passed?.length||0)+' из '+c.variants.length),'',log()].join('\n'));
 $('#log-download').onclick=()=>download('mechanic-diary.txt',log());
 $('#export-progress').onclick=()=>download('mechanic-progress-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(backup(),null,2),'application/json');
 const pick=$('#import-progress'),info=$('#backup-info');
 $('label[for="import-progress"]').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick.click()}};
 pick.onchange=async()=>{const file=pick.files[0];if(!file)return;info.replaceChildren();
 try{if(file.size>4000000)throw Error('Файл больше 4 МБ.');const b=parseBackup(await file.text());
 info.innerHTML='<div class="learn-box retry"><strong>Копия от '+esc(new Date(b.created).toLocaleString('ru-RU'))+'</strong><p>Разделов данных — '+Object.keys(b.data).length+'. Восстановление заменит текущие результаты в этом браузере, включая записи дневника. Можно сначала скачать текущую копию.</p><div class="flow-btns"><button class="btn primary" id="restore-data">Заменить прогресс</button><button class="btn" id="cancel-data">Отмена</button></div></div>';
 $('#cancel-data').onclick=()=>info.replaceChildren();
 $('#restore-data').onclick=()=>{try{restore(b.data);location.reload()}catch{info.textContent='Запись не удалась. Проверьте доступ к хранилищу браузера.'}}
 }catch(err){info.textContent=err.message}finally{pick.value=''}};
 if(detail==='backup')$('#backup').scrollIntoView({block:'center'})
};
})();
