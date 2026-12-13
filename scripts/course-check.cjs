'use strict';

// node scripts/course-check.cjs
const assert = require('node:assert/strict');
const {open} = require('./browser.cjs');

async function main() {
  const {page, browser, errors} = await open('index.html');
  try {
    const before = await page.evaluate(() => {
      const root = document.querySelector('#root');
      let context = 'Запуск';
      function check(value, message) {
        if (!value) throw Error(context + ' — ' + message);
      }
      function find(selector, parent = root) {
        const el = parent.querySelector(selector);
        check(el, 'нет элемента ' + selector);
        return el;
      }
      const click = selector => find(selector).click();

      // The order of both questions and choices changes on each attempt.
      function submitLesson(lesson, mistake = false) {
        const fields = root.querySelectorAll('fieldset');
        check(fields.length === 2 && lesson.quiz.length === 2, 'ожидаются два вопроса');
        fields.forEach((field, index) => {
          const text = find('legend', field).textContent.replace(/^\d+\. /, '');
          const q = lesson.quiz.find(item => item.q === text);
          check(q && q.options[q.correct], 'нет ключа к вопросу ' + text);
          const answer = mistake && !index ? (q.correct + 1) % q.options.length : q.correct;
          find('input[value="' + answer + '"]', field).click();
          check(find('#score').disabled === (index === 0), 'кнопка проверки доступна не вовремя');
        });
        click('#score');
        const outcome = Lab.get('lessons', {})[lesson.id];
        check(outcome.passed === !mistake, 'неверный зачёт урока');
        return outcome;
      }
      for (const lesson of lessons) {
        context = 'Урок ' + lesson.id;
        renderCourse(root, lesson.id);
        click('#test-lesson');
        if (lesson === lessons[0]) {
          submitLesson(lesson, true);
          renderCourse(root, 'review-' + lesson.id);
        }
        const result = submitLesson(lesson);
        check(result.retained === 0 && result.due === result.at + Lab.day, 'срок первого повтора');
      }

      const lesson = lessons[0];
      context = 'Повторение ' + lesson.id;
      renderCourse(root, 'review-' + lesson.id);
      check(submitLesson(lesson).retained === 0, 'досрочная попытка повысила оценку памяти');
      // Advance only the date for this lesson. Keep all other records intact.
      function makeDue() {
        const records = Lab.get('lessons', {});
        records[lesson.id].due = Date.now() - 1;
        Lab.set('lessons', records);
        renderCourse(root, 'review-' + lesson.id);
      }
      makeDue();
      click('#return');
      click('#test-lesson');
      check(submitLesson(lesson).retained === 0, 'повтор с просмотром текста засчитан по памяти');
      makeDue();
      const recalled = submitLesson(lesson);
      check(recalled.retained === 1 && recalled.due === recalled.at + 3 * Lab.day, 'срок второго повтора');

      for (const topic of mathTopics) {
        context = 'Математика ' + topic.id;
        renderMath(root, topic.id);
        click('[data-exam]');
        function submitMath(mistake,passed=false) {
          const index = Lab.get('math', {}).tests[topic.id];
          const task = topic.tasks[index];
          check(task && Number.isFinite(task.answer), 'не найдено контрольное задание');
          find('#math-answer').value = String(task.answer + (mistake ? 1 : 0)).replace('.', ',');
          find('form').requestSubmit();
          check(Lab.get('math', {}).passed.includes(topic.id) === passed, 'неверный зачёт контроля');
          return index;
        }
        submitMath(false);
        click('[data-another]');
        const previous = submitMath(true);
        const seen = new Set();
        for(let n=0;n<3;n++){
          click('[data-another]');
          const next=submitMath(false,n===2);
          check(n||next!==previous,'после ошибки повторился тот же пример');
          seen.add(next);
        }
        check(seen.size===3,'контроль не охватил три разных задания');
      }

      for (const item of diagnosticCases) {
        renderWorkshop(root, item.id);
        for (const [variant, task] of item.variants.entries()) {
          context = 'Диагностика ' + item.id + ', вариант ' + (variant + 1);
          const state = () => Lab.get('diagnostics', {})[item.id];
          click('[data-variant="' + variant + '"]');
          for (const i of task.proof) {
            click('[data-check="' + i + '"]');
            click('[data-tool="' + i + '"]');
            click('[data-proof="' + i + '"]');
          }
          click('[data-act="facts"]');
          const choose = (name, value) => click('input[name="' + name + '"][value="' + value + '"]');
          choose('cause', variant);
          choose('answer', task.answers.indexOf(task.answer));
          click('[data-act="diagnose"]');
          choose('action', variant);
          choose('control', 1 - variant);
          click('[data-act="verify"]');
          check(!state().passed.includes(variant), 'зачтён неверный контроль');
          choose('control', variant);
          click('[data-act="verify"]');
          check(state().passed.includes(variant) && state().runs[variant].step === 3, 'заявка осталась открытой');
        }
      }
      const original = backupTools.backup();
      const parsed = backupTools.parseBackup(JSON.stringify(original));
      backupTools.restore({});
      check(!Object.keys(Lab.snapshot()).length, 'сброс перед восстановлением не выполнен');
      backupTools.restore(parsed.data);
      return original.data;
    });
    await page.reload();
    const after = await page.evaluate(() => Lab.snapshot());
    assert.deepEqual(after, before, 'Данные изменились при переносе через JSON и перезагрузке');
    assert.deepEqual(errors, [], 'Ошибки браузера');
    const totals = {
      lessons: Object.values(after.lessons).filter(x => x.passed).length,
      math: after.math.passed.length,
      diagnostics: Object.values(after.diagnostics).reduce((n, x) => n + x.passed.length, 0)
    };
    assert.deepEqual(totals, {lessons: await page.evaluate(()=>lessons.length), math: 23, diagnostics: 20});
    console.log('Проверены уроки, математика, диагностика и восстановление прогресса.', totals);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
