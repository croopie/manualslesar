'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
async function main(){
  const {page,browser,errors}=await open();
  try{
    if(!await page.evaluate(()=>!!window.renderA2)){
      await page.addScriptTag({path:'a2.js'});
      await page.addStyleTag({path:'a2.css'});
    }
    await page.setViewportSize({width:360,height:820});
    const result=await page.evaluate(()=>{
      const root=document.querySelector('#root');
      const find=s=>root.querySelector(s);
      const state=()=>Lab.get('a2',{});
      const check=(c,msg)=>{if(!c)throw Error(msg)};
      const click=id=>{
        const btn=find('[data-a2="'+id+'"]');
        check(btn&&!btn.disabled,'Недоступна кнопка '+id+' · '+root.innerText.slice(0,80));
        btn.click();
      };
      const open=id=>renderA2(root,id);
      const input=s=>{
        const el=find('#a2-write'); el.value=s; el.dispatchEvent(new Event('input',{bubbles:true}));
      };
      const fit=label=>check(root.scrollWidth<=root.clientWidth+1,'Переполнение · '+label);
      open();
      check(a2Print.length===21&&a2Units.length===21,'Не все темы добавлены');
      fit('начальная страница');
      open('order'); click('step-2'); click('hint'); click('reveal');
      check(!state().practice,'Просмотр образца попал в прогресс');
      click('retry'); input('We the oil check.');click('check');
      check(!!find('.a2-fix'),'Пропущен неверный порядок');
      check(!!find('[data-a2="memo-order-2"]'),'Карточка для ошибки недоступна');
      for(const t of a2Units){
        open(t.id);
        fit(t.id);
        const [gap,build,write]=t.rows;
        const correct=gap.pattern.match(/\{([^}]+)\}/)[1];
        const choice=[...root.querySelectorAll('.a2-choice')].find(el=>el.textContent===correct);
        check(choice,t.id+' · нет ответа'); choice.click(); click('check');
        check(!!find('.a2-good'),t.id+' · выбор');
        click('step-1');
        const tokens=build.pattern.replace(/[.?,]/g,'').split('|');
        for(const word of tokens){
          const next=[...root.querySelectorAll('.a2-bank button:not(:disabled)')].find(b=>b.textContent===word);
          check(next,t.id+' · нет слова '+word); next.click();
        }
        click('check');check(!!find('.a2-good'),t.id+' · конструктор');
        click('step-2');
        check(!find('.a2-model'),t.id+' · образец в задании на письмо');
        const alt={negative:"The engine doesn’t work!",can:"Can you say that again?",future:"I'll call the supervisor",result:"I've already checked the filter."};
        input(alt[t.id]||write.en); click('check'); check(!!find('.a2-good'),t.id+' · перевод');
      }
      check(state().practice.length===63&&state().passed.length===0,'Тренировка изменила самостоятельные зачёты');
      const tests=a2Units.flatMap(t=>t.rows.slice(3));
      check(new Set(tests.map(q=>q.ru)).size===42,'Повторяющиеся вопросы');
      open('mix');click('begin');
      for(let i=0;i<6;i++)click('skip');
      check(!state().passed.length&&state().weak.length===6,'Зачёт за пропуск');
      for(let n=0;n<7;n++){
        click('begin');
        const seen=[];
        for(let i=0;i<6;i++){
          const ru=find('.a2-question').textContent;
          const q=tests.find(x=>x.ru===ru);
          check(q,'Нет фразы '+ru);
          check(!seen.includes(q.id),'Повтор фразы на проверке');
          seen.push(q.id);
          check(!find('.a2-model,.a2-good,.a2-fix,[data-a2="hint"]'),'Утечка ответа');
          input(q.en);click('record');
        }
        check(state().last===6,'Ошибка проверки фраз');
      }
      const data=state();
      check(validA2(data)&&data.passed.length===42&&!data.weak.length,'Неполный прогресс');
      check(!validA2({...data,passed:['illegal']})&&!validA2(null),'Неверная копия прошла проверку');
      if(backupTools.backup().data.a2&&typeof window.Memo!=='undefined'){
        const raw=JSON.stringify(backupTools.backup());
        check(backupTools.parseBackup(raw).data.a2.passed.length===42,'Ошибка импорта');
      }
      fit('разбор');
      return [data.practice.length,data.passed.length];
    });
    assert.deepEqual(result,[63,42]);
    assert.deepEqual(errors,[]);
    console.log('A2 · 21 тема, 63 тренировочных и 42 самостоятельных задания, повтор ошибок.');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
