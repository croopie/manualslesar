(() => {
'use strict';
// Session-only practice. Journal details never become part of the English score.
const {modal,esc,shuffle}=Lab;
const fallback={title:'У машины есть неисправность.',en:'There is a problem with the machine.'};
const links=[
  ['Я сообщил мастеру, когда загорелась лампа.','I told the supervisor ___ the light came on.','when','because','so',
   'When отвечает на вопрос «когда?». Совпадение по времени не доказывает причину.'],
  ['Я остановился, потому что увидел утечку.','I stopped ___ I saw a leak.','because','so','but',
   'Because вводит причину решения остановиться. Причина самой утечки пока не установлена.'],
  ['Я увидел утечку, поэтому остановился.','I saw a leak, ___ I stopped.','so','because','when',
   'So вводит результат. Сначала сообщаем факт, затем говорим, что сделали.'],
  ['Я проверил шланг, но причину пока не знаю.','I checked the hose, ___ I do not know the cause yet.','but','so','because',
   'But выражает противопоставление. Проверка уже была, а причина пока неизвестна.']
];
const statusText={
 open:['В работе','The case is still open.','Случай пока в работе.'],
 check:['Проверить','We still need to check the result.','Нам ещё нужно проверить результат.'],
 done:['Решено','The case is closed.','Случай закрыт.']
};
const button=(action,label,cls='',data='')=>'<button type="button" class="btn '+cls+'" data-se="'+action+'" '+data+'>'+esc(label)+'</button>';
const english=s=>'<span lang="en">'+esc(s)+'</span>';
const clip=(v,n=140)=>{const s=String(v||'').trim();return esc(s.length>n?s.slice(0,n)+'…':s)};
function open(c){
 const entries=window.fieldGuide||[];
 const lookup=q=>q.trim()?findTerms.symptoms(entries,q):entries;
 const suggestions=lookup(c.symptom||'').slice(0,4);
 const [status,englishStatus,ruStatus]=statusText[c.status]||statusText.open;
 const log=[['conditions','Условия'],['checks','Проверки'],['cause','Версия или причина'],['action','Действия'],['result','Результат']]
   .filter(([k])=>c[k]?.trim()).map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(c[k])+'</dd>').join('');
 const body=modal('Передача смены на английском',`
   <section class="se-shift">
     <div class="se-log"><small>${esc(c.date)} · ${esc(status)}</small>
       <strong>${clip(c.machine,90)}</strong><p>${clip(c.symptom,220)}</p>
       <details><summary>Свериться с журналом</summary><dl><dt>Жалоба</dt><dd>${esc(c.symptom)}</dd>${log}</dl></details>
     </div>
     <div class="se-steps" aria-label="Шаги упражнения"></div>
     <section id="se-stage"></section>
     <p class="fine muted">Тренировка остаётся в этом окне. После закрытия черновик исчезнет. В журнал и статистику ничего не записывается.</p>
   </section>`);
 const $=s=>body.querySelector(s),stage=$('#se-stage');
 const steps=['Тема','Фраза A1','Связки A2','Мой отчёт'];
 let index=0,selected=null,words=[],order=[],bank=[],attempt='',lastSearch='',quiz=[],revealed=false;
 function render(step,move=true){
   index=step;
   $('.se-steps').innerHTML=steps.map((label,i)=>button('step',(i+1)+'. '+label,i===step?'primary':'','data-step="'+i+'" '+(i&&!selected?'disabled':'')+(i===step?' aria-current="step"':''))).join('');
   [pick,assemble,grammar,report][step]();
   if(move){
     const d=body.closest('dialog');
     if(d)d.scrollTop=0;
     const heading=stage.querySelector('h3');
     heading.tabIndex=-1;
     heading.focus({preventScroll:true});
   }
 }
 function pick(){
   stage.innerHTML=`<h3>Какую жалобу передать мастеру?</h3>
     <p>Выберите похожую фразу. Уточните, подходит ли она к записи. Поиск не устанавливает причину.</p>
     <label class="jr-input">Найти другую тему<input id="se-search" type="search" autocomplete="off" placeholder="Например, течь, сцепление или oil" value="${esc(lastSearch)}"></label>
     <div class="se-results"></div>
     <div class="flow-btns">${button('own','Своя жалоба','light')}${selected?button('continue','Продолжить','primary'):''}</div>
     <p class="fine muted">Вариант «Своя жалоба» даст нейтральную фразу для разминки. В конце сформулируйте свой случай самостоятельно.</p>`;
   const list=$('.se-results');
   function refresh(){
     const matches=lastSearch.trim()?lookup(lastSearch):suggestions;
     const hits=matches.slice(0,8);
     list.innerHTML=hits.map(g=>'<button type="button" data-se="pick" data-id="'+esc(g.id)+'"><span>'+esc(g.group)+'</span>'+esc(g.title)+'</button>').join('')||
       '<p class="muted">Подходящей подсказки нет. Попробуйте одно слово или выберите свою жалобу.</p>';
     if(matches.length>hits.length)list.insertAdjacentHTML('beforeend','<p class="fine muted">Первые '+hits.length+' из '+matches.length+'. Уточните запрос.</p>');
   }
   $('#se-search').oninput=e=>{lastSearch=e.target.value;refresh()};
   refresh();
 }
 function choose(g){
   if(!g)return;
   if(g!==selected){
     selected=g;
     words=g.en.replace(/[.!?]+$/,'').trim().split(/\s+/);
     resetWords();
     revealed=false;
   }
   render(1);
 }
 function resetWords(){
   order=[];bank=shuffle(words.map((_,i)=>i));
   if(bank.map(i=>words[i]).join(' ')===words.join(' '))bank.push(bank.shift());
 }
 function assemble(){
   stage.innerHTML=`<h3>Соберите фразу для мастера</h3>
     <p>${selected===fallback?'Разминка. ':''}<b>${esc(selected.title)}</b></p>
     <p class="fine muted">Нажимайте слова по порядку. Повторное нажатие в верхней строке вернёт слово вниз.</p>
     <div class="se-chips se-answer" lang="en" aria-label="Ваша фраза"></div>
     <div class="se-chips se-words" lang="en"></div>
     <div class="flow-btns">${button('check','Сверить','primary')}${button('clear','Заново')}${button('show','Образец')}</div>
     <div id="se-result" role="status"></div>
     <div class="flow-btns">${button('grammar','К временам и союзам →','light')}</div>`;
   drawWords();
 }
 function drawWords(){
   $('.se-answer').innerHTML=order.map(i=>button('return',words[i],'light','data-i="'+i+'"')).join('')||'<span class="muted" lang="ru">Здесь появится фраза</span>';
   $('.se-words').innerHTML=bank.map(i=>button('word',words[i],'','data-i="'+i+'" '+(order.includes(i)?'disabled':''))).join('');
   $('#se-result').replaceChildren();
 }
 function check(show){
   const box=$('#se-result');
   if(!show&&order.length!==words.length){
     box.textContent='Осталось разместить слов — '+(words.length-order.length)+'.';
     return;
   }
   const correct=order.map(i=>words[i]).join(' ')===words.join(' ');
   const msg=show?'Один из вариантов':correct?'Совпадает с образцом':'Порядок отличается. Сравните, кто действует и что происходит.';
   box.innerHTML='<div class="learn-box '+(!show&&correct?'good':'')+'"><strong>'+msg+'</strong><p>'+english(selected.en)+'</p></div>';
 }
 function freshQuiz(){
   const current=c.status==='done'?
     ['Сейчас этот случай закрыт.','This case ___ now closed.','is','was','are','Сейчас описываем статус одного случая. Для this case в настоящем времени нужно is.']:
     ['Случай всё ещё в работе.','The case ___ still open.','is','are','be','Один случай можно заменить словом it. Для it нужна форма is.'];
   const logged=c.checks?.trim()?
     ['Я записал проверки.','I ___ the checks.','recorded','am recording','record','Проверки уже записаны. Здесь действие в прошлом. Record становится recorded.']:
     ['Я записал жалобу.','I ___ the complaint.','recorded','record','am recording','Запись уже сделана. Для завершённого действия нужно прошедшее время Past Simple.'];
   quiz=[logged,current,shuffle(links)[0]].map(row=>({row,choices:shuffle(row.slice(2,5)),answer:null}));
 }
 function grammar(){
   if(!quiz.length)freshQuiz();
   stage.innerHTML='<h3>Когда произошло событие и как его объяснить?</h3><p class="fine muted">Первые две фразы опираются на запись. Последняя — отдельный пример на выбор союза. Передайте смысл русского предложения.</p>'+
     quiz.map(({row,choices},i)=>'<section class="se-task" data-task="'+i+'"><p>'+esc(row[0])+'</p><p class="se-gap">'+english(row[1])+'</p>'+
      '<div class="flow-btns" lang="en">'+choices.map((word,k)=>button('gap',word,'','data-task-id="'+i+'" data-choice="'+k+'"')).join('')+
      '</div><div role="status"></div></section>').join('')+
     '<div class="flow-btns">'+button('report','Написать отчёт','primary')+button('repeat','Ещё раз')+'</div>';
   quiz.forEach((_,i)=>mark(i));
 }
 function mark(i){
   const {answer,row,choices}=quiz[i];
   if(answer===null)return;
   const correct=choices[answer]===row[2],box=$('[data-task="'+i+'"]');
   box.querySelectorAll('button').forEach((b,k)=>{
     b.setAttribute('aria-pressed',String(k===answer));
     b.classList.toggle('se-bad',!correct&&k===answer);
     b.classList.toggle('se-good',correct&&k===answer);
   });
   box.querySelector('.se-gap').innerHTML=english(correct?row[1].replace('___',row[2]):row[1]);
   box.querySelector('[role="status"]').textContent=(correct?'Верно. ':'Сверьте смысл и попробуйте ещё раз. ')+row[5];
 }
 function model(){
   // The date belongs to the journal entry. Do not infer when the failure happened.
   const date=new Date(c.date+'T00:00:00Z');
   const day=Number.isFinite(date.valueOf())?' on '+date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
   const lines=[
     ['I logged this complaint'+day+'.','Я записал эту жалобу'+(day?' '+c.date:'')+'.'],
     [selected.en,selected.title]
   ];
   if(c.checks?.trim()){
     const hasResult=!!c.result?.trim();
     lines.push(hasResult?['I recorded the checks and the result.','Я записал проверки и результат.']:
        ['I listed the checks, but the result is not in the log yet.','Я перечислил проверки, но результата в журнале пока нет.']);
   }else if(c.status!=='done'){
     lines.push(['There are no checks in the log yet.','В журнале пока нет записей о проверках.']);
   }
   lines.push([englishStatus,ruStatus]);
   return lines;
 }
 function report(){
   const hints=[
     ['Что случилось и когда?',c.symptom,'The machine … / I noticed …'],
     ['При каких условиях?',c.conditions,'It happened when …'],
     ['Что проверили?',c.checks,'I checked … / We still need to check …'],
     ['Что известно о причине?',c.cause,'We found … / I am not sure yet.'],
     ['Что сделали и каков результат?',[c.action,c.result].filter(Boolean).join(' · '),'We …, but … / We …, so …']
   ];
   stage.innerHTML=`<h3>Передайте смену своими словами</h3>
     <p>Напишите или произнесите 3–5 фраз. Назовите машину, жалобу, проверку и статус. Не придумывайте причину, если её не подтвердили.</p>
     <details class="se-aid"><summary>Подсказки по вашей записи</summary>
     ${hints.map(([title,example,hint])=>'<div><b>'+title+'</b><p>'+clip(example||'В записи нет данных.')+'</p>'+english(hint)+'</div>').join('')}
     </details>
     <label class="jr-input">Мой отчёт на английском<textarea id="se-draft" lang="en" autocomplete="off" spellcheck="false" rows="5" maxlength="1800" placeholder="Write a short report here…">${esc(attempt)}</textarea></label>
     <p class="fine muted">Сравните смысл самостоятельно. Тренажёр не выставляет баллы за свободный текст или устную речь.</p>
     <div class="flow-btns">${button('model',revealed?'Скрыть образец':'Сравнить с образцом','primary')}${button('grammar','К упражнениям')}</div>
     <section id="se-model" ${revealed?'':'hidden'}>
        <div class="learn-box"><strong>Один из вариантов</strong>
        ${model().map(([en,ru])=>'<div class="se-line">'+english(en)+'<small>'+esc(ru)+'</small></div>').join('')}
        </div>
        <p class="fine muted">Дата относится к записи. Вторая фраза описывает жалобу на момент обращения. ${selected===fallback?'Замените общую фразу собственным описанием. ':''}Добавьте фактические замеры и действия. Закрытие записи само по себе не даёт допуска к работе.</p>
        <fieldset><legend>Самопроверка</legend>
          ${['Я отделил наблюдения от предположений.','Я назвал проверку в прошедшем времени или объяснил, что ещё нужно проверить.','Я связал события словами when, because, but или so и указал статус.'].map(s=>'<label><input type="checkbox"> '+s+'</label>').join('')}
        </fieldset>
        ${window.Memo?.open?'<p class="fine muted">В карточку попадёт только учебная фраза без данных журнала и черновика. Сохранение — в следующем окне.</p>'+button('memo','В карточки · учебная фраза','light'):''}
     </section>`;
   $('#se-draft').oninput=e=>{attempt=e.target.value};
 }
 body.addEventListener('click',event=>{
   const b=event.target.closest('[data-se]');
   if(!b||b.disabled)return;
   const d=b.dataset,n=+d.i;
   switch(d.se){
     case 'pick':choose(entries.find(g=>g.id===d.id));break;
     case 'own':choose(fallback);break;
     case 'continue':render(1);break;
     case 'step':render(+d.step);break;
     case 'word':if(!order.includes(n))order.push(n);drawWords();break;
     case 'return':order=order.filter(i=>i!==n);drawWords();break;
     case 'clear':resetWords();drawWords();break;
     case 'check':check(false);break;
     case 'show':check(true);break;
     case 'grammar':render(2);break;
     case 'repeat':freshQuiz();render(2);break;
     case 'gap':quiz[+d.taskId].answer=+d.choice;mark(+d.taskId);break;
     case 'report':render(3);break;
     case 'model':
       revealed=!revealed;
       $('#se-model').hidden=!revealed;
       b.textContent=revealed?'Скрыть образец':'Сравнить с образцом';
       if(revealed)$('#se-model').scrollIntoView({block:'nearest'});
       break;
     case 'memo':
       window.Memo.open({
         context:'Английский · передача смены',
         question:'Как передать жалобу по-английски? '+selected.title,
         answer:selected.en,
         source:selected===fallback?'#english/reports':'#guide/'+selected.id
       });
       break;
   }
 });
 render(0,false);
 $('#se-search').focus({preventScroll:true});
 return body;
}
window.ShiftEnglish={open};
})();
