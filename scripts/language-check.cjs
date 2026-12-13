'use strict';

// node scripts/language-check.cjs
const assert = require('node:assert/strict');
const {open} = require('./browser.cjs');

async function main() {
  const {page, browser, errors} = await open('index.html');
  try {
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
        check(state().requests['q' + n], 'не зачтён диалог ' + n);
        click('next');
      }

      mode('reports');
      for (const [n, report] of englishPrint.reports.entries()) {
        const lines = report.en.split(/(?<=[.!?])\s+/);
        check(lines.length === 4, 'неожиданная длина отчёта ' + n);
        if (!n) {
          click('check-report');
          check(!state().reports.r0, 'зачтён пустой отчёт');
        }
        lines.forEach((line, i) => fill(root.querySelector('#en-line-' + i), line));
        click('check-report');
        check(state().reports['r' + n], 'не зачтён отчёт ' + n);
        click('next-report');
      }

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
    const totals = Object.fromEntries(['cards', 'grammar', 'requests', 'reports', 'read', 'listen']
      .map(name => [name, Object.keys(progress.english[name]).length]));
    console.log('Проверены атлас, повтор слов, задания по английскому и чтение без аудио.', totals);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
