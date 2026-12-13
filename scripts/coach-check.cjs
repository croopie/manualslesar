'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
async function main(){
  const {browser,page,errors}=await open('index.html',{viewport:{width:360,height:820}});
  try{
    if(!(await page.evaluate(()=>!!window.Coach))){
      await page.addScriptTag({path:'coach.js'});
      await page.addStyleTag({path:'coach.css'});
    }
    const totals=await page.evaluate(()=>{
      const root=document.getElementById('root');
      function check(ok,msg){if(!ok)throw new Error(msg)}
      const one=s=>root.querySelector(s);
      function show(detail){
        renderCoach(root,detail);
        check(document.documentElement.scrollWidth<=innerWidth+1,'Выход за край экрана '+detail);
      }
      check(Coach.next().href==='#course/l01','Старт с безопасности');
      show('exam');
      check(!one('[data-co-start]'),'Начат экзамен по незнакомым урокам');
      const [first,second]=lessons;
      const question=first.quiz[0];
      const wrong=(question.correct+1)%3;
      Coach.record(first,question,wrong);
      check(Coach.next().href==='#course/'+first.id,'Ошибка попала в план');
      show('errors');
      check(one('.co-log details').textContent.includes(question.why),'Нет разбора вопроса');
      one('.co-log details summary').click();
      one('[data-co-card]').click();
      check(document.querySelector('#overlay').open,'Создание карточки');
      document.querySelector('#overlay').close();
      Coach.record(first,question,question.correct);
      const course=Object.fromEntries([first,second].map(l=>[l.id,{tried:1,passed:true,due:Date.now()+Lab.day}]));
      Lab.set('lessons',course);
      const a2=a2Units[0].rows[3];
      Lab.set('a2',{practice:[],passed:[],weak:[a2.id],sessions:1,last:0});
      check(Coach.next().href==='#a2/'+a2.topic,'План не отражает трудность с A2');
      show('map');
      check(root.querySelectorAll('.co-map details').length===5,'Пять направлений');
      for(const item of root.querySelectorAll('.co-map details'))item.open=true;
      check(one('.co-map .co-gap')&&document.documentElement.scrollWidth<=innerWidth+1,'Отображение пробела на мобильном');
      show('exam');
      one('[data-co-start]').click();
      const fields=[...root.querySelectorAll('fieldset')];
      check(fields.length===2,'По одному вопросу из каждого изученного урока');
      fields.forEach((field,i)=>{
        const text=field.querySelector('legend').textContent.replace(/^\d+\. /,'');
        const q=[...first.quiz,...second.quiz].find(q=>q.q===text);
        check(q,'Вопрос из не пройденной темы');
        field.querySelector('input[value="'+(q.correct+i)%3+'"]').click();
        check(!one('.learn-box')&&Lab.get('coach',{}).attempts===0,'Нельзя подсказывать или засчитывать до сдачи');
      });
      one('form button').click();
      check(one('.co-report')&&one('.co-report').textContent.includes('1 из 2'),'Проверить результат');
      const d=Lab.get('coach',{});
      check(Coach.valid(d)&&d.history.length===1&&d.attempts===1,'Утрачен результат');
      check(JSON.stringify(course)===JSON.stringify(Lab.get('lessons',{})),'Изменены сроки уроков');
      const bad=structuredClone(d); bad.history[0].answers[0].key='foo';
      check(!Coach.valid(bad)&&!Coach.valid(null)&&!Coach.valid({...d,attempts:-1}),'Сломанная копия принята');
      show('errors');
      check(one('.co-log').textContent.includes(a2.ru)&&one('.co-log').textContent.includes('Смешанный экзамен'),'Не видны ошибки A2 или экзамена');
      if(document.querySelector('.nav-link[data-key="coach"]')){
        const copy=backupTools.parseBackup(JSON.stringify(backupTools.backup()));
        check(copy.data.coach.history.length===1,'Не прошёл перенос');
      }
      return {topics:5,score:d.history[0].score,questions:fields.length};
    });
    await page.reload();
    assert.equal(await page.evaluate(()=>Lab.get('coach',{}).attempts),1);
    assert.deepEqual(errors,[]);
    console.log('Проверены рекомендации, карта знаний, разборы и смешанный экзамен.',totals);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
