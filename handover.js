(() => {
'use strict';
const {esc}=Lab;
const reports={
 transmission:[
  ['because','Мы проверили общую магистраль, потому что сцепление пробуксовывало. Давление было низким.','We checked the main line because the clutch was slipping. The pressure was low.'],
  ['but','Давление в общей магистрали было нормальным, но в ветви F оно было низким.','The pressure in the main line was normal, but it was low in line F.'],
  ['so','Показания скорости различались, поэтому мы пока не можем подтвердить пробуксовку.','The speed readings were different, so we cannot confirm slip yet.']
 ],
 mechanics:[
  ['but','Втулка в допуске, но палец слишком тонкий.','The bushing is within limits, but the pin is too thin.'],
  ['because','Зазор слишком большой, потому что отверстие во втулке слишком большое.','The clearance is too large because the hole in the bushing is too big.'],
  ['but','Зазор в норме, но втулка смещается в проушине.','The clearance is normal, but the bushing moves in the lug.']
 ],
 engine:[
  ['when','Водитель остановил двигатель, когда загорелась лампа давления масла. Давление было низким.','The driver stopped the engine when the oil warning light came on. The pressure was low.'],
  ['but','Манометр показал нормальное давление, но датчик показал низкое давление.','The gauge showed normal pressure, but the sensor showed low pressure.'],
  ['so','Обороты двигателя были слишком низкими для этой проверки, поэтому нам нужны дополнительные данные.','The engine speed was too low for this test, so we need more data.']
 ],
 hydraulics:[
  ['but','Подача насоса была низкой, но расход через клапан был в норме.','The pump flow was low, but the flow through the valve was normal.'],
  ['because','Стрела двигалась медленно, потому что слишком много масла уходило через клапан.','The boom moved slowly because too much oil went through the valve.'],
  ['but','До цилиндра доходило достаточно масла, но мы обнаружили внутреннюю утечку.','Enough oil reached the cylinder, but we found an internal leak.']
 ]
};
window.handover={reports,html(topic,c){
 const [conjunction,ru,en]=reports[topic][c.fault];
 return `<section class="dx-msg dx-english"><div class="eyebrow">Передача смены · Шаг к A2</div>
 <h3>Что скажете мастеру?</h3>
 <p>Сначала сообщите о проблеме. ${esc(c.ru)} Затем передайте результат, используя <b lang="en">${conjunction}</b>.</p><p>${esc(ru)}</p>
 <textarea rows="3" aria-label="Мой отчёт на английском" maxlength="850" placeholder="Напишите свой вариант по памяти"></textarea>
 <details><summary>Сравнить с примером</summary><p lang="en"><b>${esc(c.en)} ${esc(en)}</b></p>
 <p>Проверьте порядок слов, время глагола и смысл союза. Пример допускает другие переводы. Это тренировка без оценки.</p>
 <div class="flow-btns"><a class="text-link" href="#a2/${conjunction}">Разобрать ${conjunction} →</a><button class="btn light" data-keep-report>Запомнить фразу</button></div></details></section>`;
},save(topic,c,attempt){
 const [connector,ru,en]=reports[topic][c.fault];
 Memo.open({context:'Английский · передача смены',question:'Передайте результат с '+connector+'. '+ru,answer:en,example:attempt,source:'#a2/'+connector});
}};
window.croatian=[
 ['Добрый день, я помощник механика.','Dobar dan, ja sam pomoćni mehaničar.','Hello, I am a mechanic’s assistant.'],
 ['Повторите, пожалуйста, помедленнее.','Molim vas, ponovite sporije.','Please say that again more slowly.'],
 ['Можете показать мне эту деталь?','Možete li mi pokazati ovaj dio?','Can you show me this part?'],
 ['Где находится мастерская?','Gdje je radionica?','Where is the workshop?'],
 ['Где техническая документация?','Gdje je tehnička dokumentacija?','Where is the technical documentation?'],
 ['Не запускайте двигатель.','Nemojte pokretati motor.','Do not start the engine.'],
 ['Мне нужна помощь.','Trebam pomoć.','I need help.'],
 ['Я заметил утечку масла.','Primijetio sam curenje ulja.','I noticed an oil leak.'],
 ['Давление слишком низкое.','Tlak je prenizak.','The pressure is too low.'],
 ['Коробка передач шумит.','Mjenjač je bučan.','The gearbox is noisy.'],
 ['Мы ждём запчасти.','Čekamo rezervne dijelove.','We are waiting for spare parts.'],
 ['Машина ещё не готова к работе.','Stroj još nije spreman za rad.','The machine is not ready for work yet.']
];
window.careerPractice=box=>{
 box.insertAdjacentHTML('beforeend','<section class="panel lib-section"><h2>В хорватской мастерской</h2><p>Попробуйте сказать фразу на хорватском и английском, затем раскройте перевод. В примерах от первого лица приведён мужской вариант.</p>'+
 croatian.map(([ru,hr,en],i)=>'<details class="skill-item"><summary>'+esc(ru)+'</summary><p lang="hr"><b>'+esc(hr)+'</b></p><p lang="en">'+esc(en)+'</p><button class="text-link" data-hr="'+i+'">В мои карточки</button></details>').join('')+'</section>');
 box.querySelectorAll('[data-hr]').forEach(b=>b.onclick=()=>{
  const [ru,hr,en]=croatian[+b.dataset.hr];
  Memo.open({question:'Как это сказать коллеге на хорватском и английском? '+ru,answer:hr+'\n'+en,source:'#library/career',context:'В хорватской мастерской'});
 });
};
})();
