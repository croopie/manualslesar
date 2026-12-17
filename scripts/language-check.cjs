'use strict';

// node scripts/language-check.cjs
const assert = require('node:assert/strict');
const {open} = require('./browser.cjs');

async function main() {
  const {page, browser, errors} = await open('index.html');
  try {
    await page.click('#cr-free');
    await page.click('[data-key="atlas"]');
    await page.waitForSelector('.at-grid');
    await page.evaluate(async () => {
      const root = document.querySelector('#root');
      const get = selector => root.querySelector(selector);
      const click = selector => get(selector).click();
      const state = () => Lab.get('atlas', {});
      function check(value, message) {
        if (!value) throw Error('Атлас — ' + message);
      }
      // Match the unlabelled quiz drawing against the visible catalogue.
      const drawings = new Map([...root.querySelectorAll('.at-item')].map(item =>
        [item.querySelector('svg.at-art').outerHTML, item.dataset.view]));
      check(drawings.size === atlasItems.length, 'отсутствующая или повторяющаяся схема');
      click('[data-mode="1"]');
      const count = get('.at-quiz progress').max;
      check(count === 10, 'ожидался полный тест по схемам');
      let missed;
      for (let i = 0; i < count; i++) {
        const id = drawings.get(get('.at-question svg.at-art').outerHTML);
        check(id, 'неизвестная схема');
        const answer = get('[data-answer="' + id + '"]');
        check(answer, 'нет правильного варианта для ' + id);
        if (!i) {
          missed = id;
          click('[data-answer]:not([data-answer="' + id + '"])');
          check(state().correct === 0 && state().errors.includes(id), 'ошибка не учтена');
          answer.click();
          check(state().total === 1, 'за один вопрос записаны две попытки');
        } else answer.click();
        click('[data-forward]');
      }
      check(state().best === 90 && state().errors.length === 1, 'ожидается 9 из 10');
      click('[data-repeat]');
      check(get('.at-quiz progress').max === 1, 'повторяется больше одной ошибки');
      click('[data-answer="' + missed + '"]');
      click('[data-forward]');
      check(state().last === 100 && !state().errors.length, 'ошибка не исправлена');
      check(state().best === 90, 'повтор одной карточки изменил общий рекорд');

      const photos = atlasItems.filter(item => item.photo);
      click('[data-mode="2"]');
      const size = get('.at-quiz progress').max;
      check(size === Math.min(10, photos.length), 'число вопросов по фото');
      for (let i = 0; i < size; i++) {
        const image = get('.at-question img');
        await image.decode();
        const item = photos.find(x => x.photo.src === image.getAttribute('src'));
        check(item, 'фото отсутствует в каталоге');
        click('[data-answer="' + item.id + '"]');
        click('[data-forward]');
      }
      check(state().best === 100 && state().last === 100, 'рекорд полного фототеста не сохранён');
    });

    // Version 3 did not record whether a dialogue or report was completed with help.
    await page.evaluate(()=>Lab.set('english',{requests:{q11:true},reports:{r7:true}}));
    await page.click('[data-key="english"]');
    await page.waitForSelector('.en-word');
    let now = Date.now();
    const day = 86400000;
    await page.clock.setFixedTime(new Date(now));
    const word = await page.evaluate(() => vocabulary[0].en);
    const button = action => page.locator('[data-en="' + action + '"]');
    async function recall(first) {
      await page.locator('[data-en="one"][data-id="0"]').click();
      if (first) await button('recall').click();
      await page.fill('[data-en-entry]', word);
      await button('test-card').click();
      await page.locator('[data-en="mode"][data-id="dictionary"]').click();
      return page.evaluate(key => Lab.get('english', {}).cards[key], word);
    }
    const first = await recall(true);
    assert.deepEqual(first, {level: 1, due: now + day});
    assert.deepEqual(await recall(false), first, 'Досрочное повторение изменило карточку');
    for (const [index, days] of [1, 3, 7].entries()) {
      now += days * day;
      await page.clock.setFixedTime(new Date(now));
      const card = await recall(false);
      assert.equal(card.level, index + 2);
      assert.equal(card.due, now + [3, 7, 14][index] * day);
    }

    const progress = await page.evaluate(() => {
      const root = document.querySelector('#root');
      const state = () => Lab.get('english', {});
      const all = action => [...root.querySelectorAll('[data-en="' + action + '"]')];
      const click = (action, id) => all(action).find(btn => id === undefined || btn.dataset.id === String(id)).click();
      const mode = id => click('mode', id);
      const fill = (el, text) => {
        el.value = text;
        el.dispatchEvent(new Event('input', {bubbles: true}));
      };
      function check(value, message) {
        if (!value) throw Error('Английский — ' + message);
      }
      check(root.querySelector('a[href="#a2"]'), 'нет перехода к A2');
      check(state().requests.q11 && state().reports.r7, 'старые результаты пропали');
      check(!Object.keys(state().reportSolo).length && !Object.keys(state().requestWrite).length &&
        !Object.keys(state().requestChoice).length,'старые результаты засчитаны автоматически');
      mode('grammar');
      click('topic', 0);
      for (const [t, topic] of englishPrint.topics.entries()) {
        for (const [n, example] of topic.examples.entries()) {
          const gap = root.querySelector('.en-prompt').textContent;
          const key = t + '-' + n;
          const isAnswer = btn => gap.replace('___', btn.dataset.value) === example.en;
          if (!t && !n) {
            all('gap').find(btn => !isAnswer(btn)).click();
            check(!state().grammar[key], 'зачтён ошибочный ответ по грамматике');
            if(window.Memo?.open){
              const original=window.Memo;
              let note;
              try {
                window.Memo={open:value=>{note=value;}};
                click('memo');
              } finally {window.Memo=original;}
              check(note.question.includes(example.ru)&&note.answer===example.en&&
                note.context==='Английский'&&note.source==='#english/grammar','потерялся контекст ошибки');
            }
            click('retry-grammar');
          }
          const answer = all('gap').find(isAnswer);
          check(answer, 'нет ответа для ' + gap);
          answer.click();
          check(state().grammar[key], 'не зачтена грамматика ' + key);
          click('next-gap');
        }
      }

      mode('requests');
      for (const [n, dialog] of englishPrint.dialogs.entries()) {
        const reply = dialog.en.split(' — ')[1];
        const answer = all('option').find(btn => btn.textContent === reply);
        check(answer, 'нет ответа в диалоге ' + n);
        answer.click();
        check(state().requests['q' + n] && state().requestChoice['q' + n], 'не зачтён диалог ' + n);
        click('next');
      }
      click('type-practice');
      check(root.querySelector('.en-title').textContent.includes('0 из 12'), 'выбор ответов дал зачёт за письмо');
      for(const [n,dialog] of englishPrint.dialogs.entries()){
        const reply=dialog.en.split(' — ')[1];
        const sentence=['Yes, I can start at 7.', 'Could you repeat that, please?', 'Please speak slower.'][n]||reply;
        if(n===11)click('hint');
        fill(root.querySelector('[data-en-entry]'),sentence);
        click('check');
        check(root.querySelector('.en-good'),'корректный ответ отклонён '+sentence);
        check(!!state().requestWrite['q'+n]===(n!==11),'проверка самостоятельного ввода '+n);
        click('next');
      }
      fill(root.querySelector('[data-en-entry]'),'Yes, I can start at 07:00.');
      click('check');
      check(root.querySelector('.en-good'),'не принято время в формате ЧЧ:ММ');
      click('retry');
      fill(root.querySelector('[data-en-entry]'),'Yes, I can start at 07:30.');
      click('check');
      check(root.querySelector('.en-review'),'неверное время принято как верное');

      mode('reports');
      for (const [n, report] of englishPrint.reports.entries()) {
        const lines = report.en.split(/(?<=[.!?])\s+/);
        check(lines.length === 4, 'неожиданная длина отчёта ' + n);
        if (!n) {
          click('check-report');
          check(!state().reports.r0, 'зачтён пустой отчёт');
          click('show-report');
          click('show-report');
        }
        if(n===1){
          click('report-hint',0);
          click('report-hint',0);
        }
        if(n===2)lines[1]='It happened at 09:00.';
        if(n===4)lines[0]="The van wouldn't start.";
        lines.forEach((line, i) => fill(root.querySelector('#en-line-' + i), line));
        click('check-report');
        check(state().reports['r' + n] && root.querySelector('.en-good'), 'не зачтён отчёт ' + n);
        check(!!state().reportSolo['r'+n]===(n>1), 'ошибка самостоятельного зачёта отчёта '+n);
        click('next-report');
      }
      // A fresh form cannot erase the recent use of an example.
      mode('reports');
      englishPrint.reports[0].en.split(/(?<=[.!?])\s+/).forEach((line,i)=>fill(root.querySelector('#en-line-'+i),line));
      click('check-report');
      check(!state().reportSolo.r0,'зачёт сразу после просмотра образца');

      mode('listen');
      if (all('read').length) {
        check(all('option').every(btn => btn.disabled), 'варианты доступны до прослушивания');
        click('read');
      }
      const first = englishPrint.topics[0].examples[0];
      check(root.querySelector('.en-prompt').textContent === first.en, 'нет текста для чтения');
      all('option').find(btn => btn.textContent === first.ru).click();
      check(state().read['0-0'], 'чтение не зачтено');
      check(!Object.keys(state().listen).length, 'чтение засчитали как аудирование');
      return backupTools.parseBackup(JSON.stringify(backupTools.backup())).data;
    });
    await page.reload();
    // Session time is flushed when leaving the page and can change on reload.
    const saved = await page.evaluate(() => Lab.snapshot());
    assert.deepEqual(saved.english, progress.english);
    assert.deepEqual(saved.atlas, progress.atlas);
    assert.deepEqual(errors, [], 'Ошибка браузера');
    await page.clock.setFixedTime(new Date(now+601000));
    await page.evaluate(()=>{
      const root=document.querySelector('#root');
      renderEnglish(root,'reports');
      englishPrint.reports[0].en.split(/(?<=[.!?])\s+/).forEach((line,i)=>{
        const field=root.querySelector('#en-line-'+i);
        field.value=line;
        field.dispatchEvent(new Event('input',{bubbles:true}));
      });
      root.querySelector('[data-en="check-report"]').click();
    });
    const latest=await page.evaluate(()=>Lab.get('english',{}));
    assert.equal(latest.reportSolo.r0,true,'после перерыва отчёт можно сдать самостоятельно');
    const totals = Object.fromEntries(['cards', 'grammar', 'requestChoice', 'requestWrite', 'reports', 'reportSolo', 'read', 'listen']
      .map(name => [name, Object.keys(latest[name]).length]));
    console.log('Проверены атлас, повтор слов, задания по английскому и чтение без аудио.', totals);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
