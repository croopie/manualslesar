(() => {
  'use strict';

  const topics = [];
  const fmt = n => Number(n.toFixed(9)).toString().replace('.', ',');
  const unitText = (n, u) => fmt(n) + (u ? ' ' + u : '');
  const parseNumber = s => /^\s*(?:\d+(?:[.,]\d+)?|[.,]\d+)\s*$/.test(s) ?
    Number(s.trim().replace(',', '.')) : NaN;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const topic = (id, group, title, theory, rule, variants, make) =>
    topics.push({ id, group, title, theory, rule, tasks: variants.map(args => make(...args)) });
  const task = (question, answer, unit, steps, diagram = '') =>
    ({ question, answer: +answer.toFixed(8), unit, steps, diagram });

  // Self-contained SVGs are also used in the printable handbook.
  const purple = '#6450cc', steel = '#455367', pale = '#e3dffd', teal = '#077965';
  const svg = (w, h, label, content) =>
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label +
    '" viewBox="0 0 ' + w + ' ' + h + '" width="100%" font-family="Arial, sans-serif" ' +
    'font-size="16" fill="' + steel + '" text-anchor="middle">' + content + '</svg>';
  const label = (x, y, value, size = 16, fill = steel) =>
    '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '">' + value + '</text>';
  const line = (x, y, X, Y, stroke = steel, width = 1.5) =>
    '<line x1="' + x + '" y1="' + y + '" x2="' + X + '" y2="' + Y +
    '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const rect = (x, y, w, h, fill, rx = 0, stroke = 'none') =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
    '" rx="' + rx + '" fill="' + fill + '" stroke="' + stroke + '"/>';
  const circle = (cx, cy, r, fill, stroke = 'none', width = 1) =>
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r +
    '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const nut = (x, y, fill) => '<g transform="translate(' + x + ' ' + y + ')">' +
    '<polygon points="-10,-6 0,-12 10,-6 10,6 0,12 -10,6" fill="' + fill +
    '"/>' + circle(0, 0, 5.3, '#fff') + '</g>';
  function counts(a, b, removing = false) {
    const total = removing ? a : a + b;
    const start = (390 - 34 * (total - 1)) / 2;
    return svg(390, 75, removing ? 'Вторая часть гаек зачёркнута' : 'Две партии гаек',
      range(total).map(i => {
        const x = start + 34 * i;
        const second = i >= (removing ? a - b : a);
        return nut(x, 36, !second ? purple : removing ? '#c9d0da' : teal) +
          (removing && second ? line(x - 11, 51, x + 11, 21, '#9d3c31', 2.6) : '');
      }).join(''));
  }
  function groups(a, b) {
    return svg(390, 8 + a * 36, a + ' рядов по ' + b + ' гаек',
      range(a).map(row => rect((390 - 34 * b) / 2, 6 + row * 36, 34 * b, 32, '#f1effc', 9) +
        range(b).map(i => nut((390 - 34 * (b - 1)) / 2 + i * 34, 22 + row * 36, purple)).join('')).join(''));
  }
  function fractions(a, b) {
    return svg(390, 78, 'Закрашено ' + a + ' из ' + b + ' частей',
      range(b).map(i => rect(15 + 360 / b * i, 21, 360 / b - 3, 34, i < a ? purple : pale, 4)).join(''));
  }
  function ruler(start, end) {
    const X = n => 23 + n * 11.8;
    return svg(400, 145, 'Участок от штриха ' + start + ' до штриха ' + end + '. Между сантиметрами 10 интервалов.',
      rect(7, 59, 386, 75, '#f9eaca', 5, '#d8bf8b') +
      range(31).map(i => line(X(i), 59, X(i), 59 + (i % 10 === 0 ? 41 : i % 5 === 0 ? 31 : 19)) +
        (i % 10 === 0 ? label(X(i), 122, i / 10, 18) : '')).join('') +
      label(316, 121, 'см', 15) +
      rect(X(start), 15, X(end) - X(start), 30, pale, 2, purple) +
      [start, end].map(n => line(X(n), 13, X(n), 75, purple, 2.4)).join(''));
  }
  function gauge(index, step) {
    // 30 equally spaced intervals from lower left to lower right.
    const pos = (i, r) => {
      const a = (135 + 9 * i) * Math.PI / 180;
      return [180 + Math.cos(a) * r, 129 + Math.sin(a) * r];
    };
    return svg(360, 260, 'Стрелка на ' + index + '-м интервале от нуля. Между ' +
      fmt(step * 5) + ' и ' + fmt(step * 10) + ' пять интервалов. Единица — бар.',
      circle(180, 129, 122, '#edf0f5', steel, 2) + circle(180, 129, 113, 'white', '#aeb7c5') +
      range(31).map(i => line(...pos(i, 106), ...pos(i, i % 5 === 0 ? 89 : 98), steel, i % 5 === 0 ? 2.4 : 1.4) +
        (i % 5 === 0 ? label(...pos(i, 72).map((v, j) => v + 5.5 * j), fmt(i * step), 17) : '')).join('') +
      label(180, 210, 'бар', 16) +
      '<polygon points="' + pos(index, 104) + ' ' + pos(index - 10, 6) + ' ' + pos(index + 10, 6) +
      '" fill="' + purple + '"/>' + circle(180, 129, 8, steel) + circle(180, 129, 3, '#fff'));
  }
  function caliper(whole, tenth) {
    // A conventional direct vernier: 10 divisions occupy 9 mm.
    const left = 24, pitch = 26, zero = left + (2 + tenth / 10) * pitch;
    const tick = i => left + i * pitch;
    const mark = i => zero + i * pitch * 0.9;
    return svg(390, 194, 'Основная шкала в мм. Ноль нониуса между ' + whole + ' и ' +
      (whole + 1) + '. Совпал штрих № ' + tenth + '. Шаг нониуса 0,1 мм.',
      rect(4, 5, 382, 88, '#f1f4f8', 3, '#aab6c6') +
      label(195, 27, 'Основная шкала, мм', 15) +
      range(14).map(i => line(tick(i), 57, tick(i), 93, steel, 1.35) +
        label(tick(i), 50, whole - 2 + i, 16)).join('') +
      rect(zero - 15, 93, 264, 94, '#f2f0fc', 3, '#afa5dd') +
      range(11).map(i => line(mark(i), 93, mark(i), 129, purple, 1.35) +
        label(mark(i), 150, i, 16, purple)).join('') +
      label(zero + 117, 175, 'Нониус · 0,1 мм', 15, purple));
  }
  function grid(a, b) {
    const d = Math.min(32, 270 / a, 142 / b), x = (390 - a * d) / 2, y = 14, h = b * d;
    return svg(390, h + 60, 'Сетка единичных квадратов', rect(x, y, a * d, h, pale, 0, purple) +
      range(a - 1).map(i => line(x + d * (i + 1), y, x + d * (i + 1), y + h, purple, 1)).join('') +
      range(b - 1).map(i => line(x, y + d * (i + 1), x + d * a, y + d * (i + 1), purple, 1)).join('') +
      label(195, y + h + 25, a + ' см') + label(x - 29, y + h / 2 + 6, b + ' см', 15));
  }
  function disk(n, diameter) {
    return svg(390, 188, (diameter ? 'Диаметр ' : 'Радиус ') + n + ' см',
      circle(173, 93, 79, diameter ? 'white' : pale, purple, diameter ? 4 : 2) +
      line(diameter ? 94 : 173, 93, 252, 93, teal, 3) + circle(173, 93, 4, teal) +
      label(diameter ? 173 : 212, 83, (diameter ? 'd = ' : 'r = ') + n + ' см', 15, teal) +
      line(233, 44, 278, 31, purple) + label(315, 36, diameter ? 'Край' : 'Круг', 16, purple));
  }
  function lever(force, distance) {
    return svg(390, 161, 'Сила направлена под прямым углом к рычагу',
      rect(40, 85, 307, 14, '#aeb8c8', 5) + nut(47, 92, steel) + label(47, 69, 'Ось') +
      line(342, 14, 342, 86, purple, 4) + '<path d="M333 69 L342 87 L351 69" fill="' + purple + '"/>' +
      label(260, 33, 'F = ' + force + ' Н', 18, purple) +
      line(47, 123, 342, 123) + [47, 342].map(x => line(x, 111, x, 129)).join('') +
      label(195, 146, 'l = ' + distance + ' см', 17));
  }

  const basic = 'Первые действия';
  const pairs = [[2,3],[4,2],[3,5],[2,2],[6,1],[4,5],[6,4],[5,2],[3,4],[5,5]];
  topic('add', basic, 'Сложение',
    'Знак «+» значит «добавьте». Чтобы сложить две кучки, назовите число гаек в первой и считайте дальше по одной за каждую гайку во второй. «=» читается «равно».',
    'Пример с деталями · 1 + 2 = 3', pairs,
    (a, b) => task(`Фиолетовых гаек — ${a}, зелёных — ${b}. Сколько всего?`, a + b, 'шт.', [
      `Начните с числа ${a}. Добавлять будем по одной.`,
      `Сделайте ещё ${b} шагов. Получится такой счёт — ${range(b + 1).map(i => a + i).join(' → ')}.`,
      `Итого ${a} + ${b} = ${a+b}. Пересчитайте все гайки для проверки.`
    ], counts(a,b)));
  topic('subtract', basic, 'Вычитание',
    'Знак «−» значит «уберите». Начните с того, сколько было. За каждую убранную деталь делайте один шаг назад в счёте.',
    'Было 5, сняли 1 · 5 − 1 = 4', pairs,
    (a,b) => task(`Было гаек — ${a+b}. Забрали ${b}. Сколько осталось?`, a, 'шт.', [
      `Начните с ${a+b}. Зачёркнутые гайки убрали.`,
      `Отсчитайте назад — ${range(b+1).map(i => a+b-i).join(' → ')}.`,
      `${a+b} − ${b} = ${a}. Проверка сложением даёт ${a} + ${b} = ${a+b}.`
    ], counts(a+b,b,true)));
  topic('groups', basic, 'Одинаковые группы',
    'В каждом ряду одинаковое число гаек. Можно считать целыми рядами. Прибавляйте число гаек в одном ряду столько раз, сколько видите рядов.',
    'Три ряда по две · 2 + 2 + 2 = 6', [[2,3],[3,3],[3,4],[4,2],[2,5],[4,3],[3,5],[5,2],[2,6],[4,4]],
    (a,b) => task(`Посчитайте гайки по рядам. Рядов — ${a}, в каждом по ${b}.`, a*b, 'шт.', [
      `Первый ряд — это ${b}. Следующий добавит ещё ${b}.`,
      `После каждого ряда получается ${range(a).map(i => b*(i+1)).join(' → ')}.`,
      `Запишите сумму. ${Array(a).fill(b).join(' + ')} = ${a*b}.`
    ], groups(a,b)));
  const products = [[3,3],[4,5],[3,6],[4,7],[5,6],[3,8],[4,9],[5,7],[3,9],[5,8]];
  topic('multiply', basic, 'Умножение',
    'Знак «×» читается «умножить». Запись 4 × 3 означает, что берём 4 три раза. Можно поменять числа местами, итог будет тот же.',
    '4 × 3 = 4 + 4 + 4 = 12', products,
    (a,b) => task(`В каждой коробке по ${b} гаек. Коробок — ${a}. Сколько гаек вместе?`, a*b, 'шт.', [
      `Размер группы — ${b}, групп — ${a}. Нужно найти ${b} × ${a}.`,
      `Складывайте ${Array(a).fill(b).join(' + ')}. Считайте по коробкам — ${range(a).map(i => b*(i+1)).join(' → ')}.`,
      `${b} × ${a} = ${a*b}. Можно проверить по рисунку.`
    ], groups(a,b)));
  topic('divide', basic, 'Деление поровну',
    'Знак «÷» читается «разделить». Представьте, что раскладываете гайки по коробкам. Кладите по одной в каждую, пока гайки не закончатся. На ноль делить нельзя.',
    '6 ÷ 2 = 3, ведь 3 × 2 = 6', products,
    (a,b) => task(`Разложите гайки (${a*b} шт.) поровну по коробкам. Всего коробок — ${a}. Сколько будет в каждой?`, b, 'шт.', [
      `За один круг расходуется ${a} шт. Всего есть ${a*b} шт.`,
      `После каждого круга остаётся ${range(b+1).map(i => a*(b-i)).join(' → ')}.`,
      `Кругов получилось ${b}. Значит, ${a*b} ÷ ${a} = ${b}. Проверка — ${b} × ${a} = ${a*b}.`
    ]));

  const parts = 'Части целого и единицы';
  topic('fraction', parts, 'Обыкновенные дроби',
    'Дробь 3/4 читается «три четверти». Нижнее число показывает, на сколько равных частей разделили целое. Верхнее говорит, сколько таких частей взять.',
    'Часть = целое ÷ нижнее число × верхнее число',
    [[1,2,4],[1,3,5],[1,4,6],[2,3,3],[3,4,2],[2,5,4],[3,5,5],[1,5,6],[3,4,4],[2,3,6]],
    (a,b,n) => task(`В наборе ${b*n} шт. Сколько штук приходится на закрашенную долю ${a}/${b}?`, a*n, 'шт.', [
      `Разделите весь набор на ${b} равных частей.`,
      `В одной части ${n*b} ÷ ${b} = ${n} шт.`,
      `Закрашено частей — ${a}. Это ${n} × ${a} = ${n*a} шт.`
    ], fractions(a,b)));
  topic('decimal', parts, 'Числа с запятой',
    'Цифры слева от запятой обозначают целые. Справа первая цифра показывает десятые, вторая — сотые. Десять десятых дают одно целое. 0,5 и 0,50 равны половине.',
    '1,2 = 1 + 2/10 · 0,05 = 5/100',
    [[1,2,3],[2,3,1],[5,1,6],[3,2,7],[7,5,2],[1,4,6],[3,7,5],[2,8,6],[5,9,3],[4,6,7]],
    (n,a,b) => task(`Толщины двух прокладок — ${fmt(n+a/10)} мм и 0,${b} мм. Какова их общая толщина без сжатия?`, n+(a+b)/10, 'мм', [
      `В первой толщине целых миллиметров — ${n}, десятых — ${a}. Во второй только десятые.`,
      `Сложите десятые. ${a} + ${b} = ${a+b}. Это ${fmt((a+b)/10)} мм.`,
      `Прибавьте целые миллиметры. ${n} + ${fmt((a+b)/10)} = ${fmt(n+(a+b)/10)} мм.`
    ]));
  topic('percent', parts, 'Проценты',
    'Знак «%» читается «процент». Один процент — одна сотая часть. Всё целиком — 100 %, половина — 50 %, четверть — 25 %. Сначала найдите 1 %, затем нужную часть.',
    'Часть = целое ÷ 100 × проценты',
    [[100,10],[200,5],[300,10],[400,25],[200,50],[600,5],[800,15],[500,20],[300,25],[400,30]],
    (n,p) => task(`Из партии в ${n} шт. проверили ${p} %. Сколько деталей проверили?`, n*p/100, 'шт.', [
      `За 100 % принимаем всю партию — ${n} шт.`,
      `Один процент — это ${n} ÷ 100 = ${n/100} шт.`,
      `Умножьте на число процентов. ${n/100} × ${p} = ${n*p/100} шт.`
    ]));
  topic('length', parts, 'Миллиметры и метры',
    'У одной и той же длины число миллиметров больше числа сантиметров в 10 раз. Для перехода к более мелким единицам умножайте, к более крупным — делите. При умножении на 10 запятая сдвигается на один знак вправо, при делении — влево.',
    '1 м = 100 см = 1 000 мм · 1 см = 10 мм',
    [[3,'см','мм',10],[25,'мм','см',0.1],[40,'см','м',0.01],[1.7,'м','см',100],[6.2,'см','мм',10],
      [250,'мм','м',0.001],[0.8,'м','мм',1000],[35,'мм','см',0.1],[75,'см','м',0.01],[0.4,'м','мм',1000]],
    (n,u,v,k) => {
      const f = Math.round(k < 1 ? 1/k : k);
      return task(`Переведите ${fmt(n)} ${u} в ${v}.`, n*k, v, [
        k < 1 ? `В 1 ${v} содержится ${f} ${u}.` : `В 1 ${u} содержится ${f} ${v}.`,
        k < 1 ? `Ищем более крупные единицы. Делим на ${f}.` : `Ищем более мелкие единицы. Умножаем на ${f}.`,
        `${fmt(n)} ${k < 1 ? '÷' : '×'} ${f} = ${fmt(n*k)} ${v}.`
      ]);
    });

  const tools = 'Чтение шкал';
  topic('ruler', tools, 'Линейка',
    'Подписи на линейке даны в сантиметрах. Между соседними числами десять промежутков по 1 мм. Считайте промежутки. Если левый край не на нуле, вычтите его показание из правого.',
    'Длина = конец − начало',
    [[0,14],[0,22],[3,18],[7,27],[10,23],[4,20],[11,28],[5,24],[8,29],[12,25]],
    (a,b) => task('Какова длина фиолетовой детали между двумя метками?', b-a, 'мм', [
      'Один сантиметр содержит 10 мм. Один маленький промежуток здесь равен 1 мм.',
      `Слева ${Math.floor(a/10)} см и ${a%10} мм, всего ${a} мм. Справа ${Math.floor(b/10)} см и ${b%10} мм, всего ${b} мм.`,
      `Вычитаем показания. ${b} − ${a} = ${b-a} мм.`
    ], ruler(a,b)));
  topic('gauge', tools, 'Манометр',
    'Манометр показывает давление. Найдите два соседних числа. Разделите разницу между ними на число промежутков. Получите цену одного деления. Считайте от ближайшей меньшей подписи до стрелки.',
    'Цена деления = разница показаний ÷ число промежутков',
    [[7,1],[13,1],[19,2],[24,2],[9,0.2],[4,0.5],[21,0.5],[18,0.2],[27,2],[11,0.5]],
    (i,d) => {
      const base = (i-i%5)*d;
      return task('Какое давление показывает стрелка учебного манометра?', d*i, 'бар', [
        `Между отметками ${fmt(base)} и ${fmt(base+5*d)} ровно пять промежутков.`,
        `Цена деления равна (${fmt(base+5*d)} − ${fmt(base)}) ÷ 5 = ${fmt(d)} бар.`,
        `После отметки ${fmt(base)} пройдено делений — ${i%5}. Показание равно ${fmt(base)} + ${i%5} × ${fmt(d)} = ${fmt(i*d)} бар.`
      ], gauge(i,d));
    });
  topic('caliper', tools, 'Штангенциркуль',
    'Нониус — короткая подвижная шкала внизу. Сначала посмотрите, сколько полных миллиметров прошёл её ноль по верхней шкале. Затем найдите нижний штрих, который с верхним образует прямую линию. На этом приборе его номер даёт десятые доли миллиметра.',
    'Показание = целые мм + номер совпавшего штриха × 0,1 мм',
    [[12,3],[6,5],[20,7],[14,2],[9,4],[23,8],[17,1],[11,9],[26,6],[32,4]],
    (n,d) => task('Прочитайте размер по двум шкалам. При необходимости увеличьте рисунок.', n+d/10, 'мм', [
      `Ноль нижней шкалы стоит между ${n} и ${n+1} мм. Полных миллиметров — ${n}.`,
      `Совпал штрих № ${d} нониуса. Прибавка равна ${d} × 0,1 = 0,${d} мм.`,
      `Сложите обе части. ${n} + 0,${d} = ${n},${d} мм.`
    ], caliper(n,d)));

  const shape = 'Размеры и площадь';
  const small = [[2],[3],[4],[5],[6],[7],[8],[9],[10],[12]];
  topic('square', shape, 'Степень и квадрат числа',
    'Маленькая двойка сверху означает «возведите в квадрат». Нужно умножить число само на себя. Например, 3² — это 3 × 3. Для третьей степени, или куба, берут три одинаковых множителя.',
    '3² = 3 × 3 = 9 · 3³ = 3 × 3 × 3 = 27',
    [[2,2],[3,2],[4,2],[5,2],[6,2],[2,3],[3,3],[7,2],[4,3],[8,2]],
    (n,p) => task(`Вычислите ${n}${p === 2 ? '²' : '³'}.`, n**p, '', [
      `Большое число — ${n}. Маленькая цифра ${p} указывает, сколько раз записать его в произведении.`,
      `Записываем ${Array(p).fill(n).join(' × ')}. Сначала ${n} × ${n} = ${n*n}.`,
      p === 3 ? `Умножаем ещё раз. ${n*n} × ${n} = ${n**p}.` : `Получается ${n}² = ${n*n}.`
    ]));
  topic('area', shape, 'Площадь прямоугольника',
    'Площадь показывает, сколько места занимает поверхность. Квадрат со сторонами 1 см занимает один квадратный сантиметр (1 см²). Все клетки на рисунке одинаковы. Считайте их рядами, как гайки.',
    'S = a × b · площадь = длина × ширина',
    [[3,2],[4,3],[5,4],[4,4],[7,3],[5,5],[8,4],[7,6],[9,3],[6,5]],
    (a,b) => task(`Размер пластины — ${a} см на ${b} см. Найдите её площадь.`, a*b, 'см²', [
      `В одном ряду ${a} клеток по 1 см².`,
      `Рядов — ${b}. Сложите ${Array(b).fill(a).join(' + ')}.`,
      `S = ${a} × ${b} = ${a*b} см². Обе длины даны в сантиметрах, поэтому площадь в квадратных сантиметрах.`
    ], grid(a,b)));
  topic('sqrt', shape, 'Квадратный корень',
    'Знак √ читается «квадратный корень». Ищем неотрицательное число, которое при умножении на себя даёт число под знаком. Так по площади квадрата можно узнать длину стороны.',
    '√25 = 5, потому что 5 × 5 = 25', small,
    n => task(`У квадратной пластины площадь ${n*n} см². Чему равна её сторона?`, n, 'см', [
      `Длина и ширина одинаковы. Подберите число, которое при умножении на себя даст ${n*n}.`,
      `Попробуйте соседние квадраты. ${n-1} × ${n-1} = ${(n-1)**2}, а ${n} × ${n} = ${n*n}.`,
      `Сторона равна √${n*n} = ${n} см.`
    ]));
  topic('circle', shape, 'Окружность и число π',
    'Окружность — край круга. Диаметр d проходит через центр от края до края. В длине окружности помещается чуть больше трёх диаметров. Это отношение называют числом π и читают «пи». В задачах берём приближение 3,14.',
    'C ≈ 3,14 × d · знак ≈ означает «примерно равно»', small,
    d => task(`Диаметр диска ${d} см. Найдите длину окружности. Считайте π равным 3,14.`, 3.14*d, 'см', [
      `Нужна длина края. Умножаем диаметр ${d} см на 3,14.`,
      `Уберите запятую на время. 314 × ${d} = ${314*d}.`,
      `Верните два знака после запятой, разделив на 100. ${314*d} ÷ 100 = ${fmt(3.14*d)} см.`
    ], disk(d,true)));
  topic('disk', shape, 'Площадь круга',
    'Круг — вся поверхность внутри окружности. Радиус r идёт от центра до края и равен половине диаметра. Для площади умножьте радиус на себя, затем на π. Сначала выполняют действие в скобках, затем возведение в степень.',
    'r = d ÷ 2 · S = π × r²', small,
    r => task(`Диаметр круглого торца ${2*r} см. Чему равна площадь торца при π = 3,14?`, 3.14*r*r, 'см²', [
      `Радиус вдвое меньше диаметра. r = ${2*r} ÷ 2 = ${r} см.`,
      `Возведите радиус в квадрат. r² = ${r} × ${r} = ${r*r} см².`,
      `Умножьте на 3,14. S ≈ 3,14 × ${r*r} = ${fmt(3.14*r*r)} см².`
    ], disk(r,false)));
  topic('areaUnits', shape, 'Перевод площади',
    'Один сантиметр равен десяти миллиметрам. В квадрате со стороной 1 см помещается 10 рядов по 10 квадратных миллиметров. Поэтому при переводе площади коэффициент длины умножается сам на себя.',
    '1 см² = 100 мм² · 1 м² = 10 000 см²',
    [[1,0],[3,0],[5,1],[7,1],[2.5,0],[4.2,1],[0.8,0],[3.5,1],[1.5,0],[12,1]],
    (n,reverse) => task(reverse ? `Переведите ${fmt(n*100)} мм² в см².` : `Переведите ${fmt(n)} см² в мм².`,
      reverse ? n : n*100, reverse ? 'см²' : 'мм²', [
        '1 см² = 1 см × 1 см = 10 мм × 10 мм = 100 мм².',
        reverse ? 'Ищем более крупные единицы, делим на 100.' : 'Ищем более мелкие единицы, умножаем на 100.',
        reverse ? `${fmt(n*100)} ÷ 100 = ${fmt(n)} см².` : `${fmt(n)} × 100 = ${fmt(n*100)} мм².`
      ]));

  const applied = 'Формулы в механике';
  topic('formula', applied, 'Как найти неизвестное',
    'Буква в формуле заменяет число. Равенство похоже на весы. Если обе стороны разделить на одно и то же ненулевое число, равновесие сохранится. Так можно оставить неизвестную букву одну.',
    'S = a × b → S ÷ b = a → a = S ÷ b', products,
    (a,b) => task(`Площадь S равна ${a*b} см², ширина b равна ${a} см. Чему равна длина a?`, b, 'см', [
      `Подставьте известные числа в S = a × b. Получится ${a*b} = a × ${a}.`,
      `Разделите обе стороны на ${a}. Получится ${a*b} ÷ ${a} = a. Значит, a = ${b} см.`,
      `Проверьте подстановкой. ${b} × ${a} = ${a*b} см².`
    ]));
  topic('pressure', applied, 'Давление и единицы',
    'Давление показывает, какая сила приходится на единицу площади. Паскаль (Па) — один ньютон на квадратный метр. Приставка «кило» означает тысячу, «мега» — миллион. Показания манометра часто даны в барах.',
    '1 МПа = 10 бар = 1 000 кПа = 1 000 000 Па',
    [[2,0],[5,0],[1.5,1],[8,1],[0.4,0],[12,1],[7.2,0],[0.9,1],[3.5,0],[16,1]],
    (n,reverse) => task(reverse ? `Переведите ${fmt(n*10)} бар в МПа.` : `Переведите ${fmt(n)} МПа в бары.`,
      reverse ? n : n*10, reverse ? 'МПа' : 'бар', [
        'Один мегапаскаль состоит из десяти бар.',
        reverse ? 'В мегапаскалях числовое значение меньше в 10 раз.' : 'В барах числовое значение больше в 10 раз.',
        reverse ? `${fmt(n*10)} ÷ 10 = ${fmt(n)} МПа.` : `${fmt(n)} × 10 = ${fmt(n*10)} бар.`
      ]));
  topic('hydraulic', applied, 'Сила на поршне',
    'Сила F — мера того, как сильно толкают или тянут. Её измеряют в ньютонах (Н). При одинаковом давлении больший поршень даёт большую силу. Один мегапаскаль даёт 1 Н на каждый мм². Здесь жидкость действует на весь торец с одной стороны. Трением и противодавлением пренебрегаем.',
    'F (Н) = p (МПа) × S (мм²) · p = F ÷ S',
    [[2,100,0],[3,200,0],[4,300,0],[5,100,1],[2,250,1],[1.5,200,0],[6,200,1],[4,150,0],[3,250,1],[5,120,0]],
    (p,s,reverse) => task(reverse ?
      `На площади ${s} мм² получена сила ${p*s} Н. Найдите давление по формуле F = p × S.` :
      `Давление ${fmt(p)} МПа действует на площадь ${s} мм². Какова идеальная сила на поршне?`,
    reverse ? p : p*s, reverse ? 'МПа' : 'Н', reverse ? [
      'Ищем давление p. Разделите обе стороны F = p × S на площадь S.',
      `Получится p = F ÷ S. Подставьте ${p*s} Н и ${s} мм².`,
      `p = ${p*s} ÷ ${s} = ${fmt(p)} Н/мм² = ${fmt(p)} МПа.`
    ] : [
      `Запишите p = ${fmt(p)} МПа = ${fmt(p)} Н/мм². Это сила на одном квадратном миллиметре.`,
      `Таких квадратных миллиметров ${s}. Умножьте давление на площадь.`,
      `F = ${fmt(p)} × ${s} = ${p*s} Н.`
    ]));
  topic('flow', applied, 'Расход жидкости',
    'Расход Q показывает, какой объём проходит за единицу времени. Литры в минуту записывают как л/мин. Если за 2 минуты прошло 8 литров, в среднем за минуту прошло 8 ÷ 2 = 4 литра.',
    'Q (л/мин) = объём (л) ÷ время (мин)',
    [[12,3],[10,2],[20,5],[24,4],[14,2],[60,3],[15,0.5],[18,3],[40,5],[25,0.5]],
    (v,t) => task(`За ${fmt(t)} мин через расходомер прошло ${v} л жидкости. Каков средний расход в литрах за минуту?`,
      v/t, 'л/мин', [
        `Известны объём ${v} л и время ${fmt(t)} мин. Единицы уже подходят для расчёта.`,
        t === 0.5 ? 'За полминуты прошёл указанный объём. При том же расходе за минуту пройдёт вдвое больше.' :
          'Чтобы получить средний объём за одну минуту, разделите весь объём на число минут.',
        `Q = ${v} ÷ ${fmt(t)} = ${v/t} л/мин. Проверка умножением даёт ${v/t} × ${fmt(t)} = ${v} л.`
      ]));
  topic('torque', applied, 'Момент силы',
    'Момент M показывает, насколько сильно сила стремится повернуть рычаг вокруг оси. Плечо l — кратчайшее расстояние от оси до линии действия силы. Здесь сила направлена под прямым углом к рычагу. Единица момента — ньютон-метр (Н·м).',
    'M (Н·м) = F (Н) × l (м)',
    [[10,50],[20,30],[40,20],[100,15],[50,40],[80,25],[120,30],[200,45],[60,35],[30,20]],
    (f,l) => task(`Сила ${f} Н приложена перпендикулярно рычагу. Плечо ${l} см. Вычислите момент силы.`, f*l/100, 'Н·м', [
      `Переведите плечо в метры. ${l} ÷ 100 = ${fmt(l/100)} м.`,
      `Подставьте силу и плечо. M = ${f} × ${fmt(l/100)}.`,
      `Можно сначала умножить ${f} × ${l} = ${f*l}, потом разделить на 100. Получится ${fmt(f*l/100)} Н·м.`
    ], lever(f,l)));
  window.mathTopics = topics;

  // The last three variants of each topic are reserved for independent checks.
  const trainingSize = 7;
  const find = id => topics.find(t => t.id === id);
  const groupsOfTopics = [...new Set(topics.map(t => t.group))];
  const number = topic => topics.indexOf(topic) + 1;
  const byName = title => title === tools ? 'scales' : 'study';
  const options = (list, selected) => list.map((u,i) =>
    `<option value="${i}" ${i===selected?'selected':''}>${u}</option>`).join('');

  const units = [
    ['Длина', {'мм':1, 'см':10, 'м':1000, 'км':1000000, 'дюйм':25.4}, '1 м = 100 см = 1 000 мм. Один дюйм равен 25,4 мм.'],
    ['Площадь', {'см²':100, 'мм²':1, 'м²':1000000}, 'Коэффициент перевода длины возводят в квадрат. Например, 1 см² = 10 × 10 = 100 мм².'],
    ['Объём', {'л':1000, 'мл':1, 'см³':1, 'м³':1000000}, '1 л = 1 000 мл = 1 000 см³. Один кубический метр вмещает 1 000 литров.'],
    ['Масса', {'кг':1000, 'г':1, 'т':1000000}, '1 т = 1 000 кг. Один килограмм равен 1 000 г.'],
    ['Сила', {'кН':1000, 'Н':1, 'кгс':9.80665}, '1 кН = 1 000 Н. Килограмм-сила (кгс) — единица силы. Килограмм (кг) измеряет массу.'],
    ['Давление', {'бар':100000, 'МПа':1000000, 'кПа':1000, 'Па':1, 'Н/мм²':1000000, 'psi':6894.757293168}, '1 МПа = 10 бар = 1 Н/мм². Один фунт-сила на квадратный дюйм (psi) ≈ 0,06895 бар.'],
    ['Расход', {'л/мин':1, 'л/с':60, 'м³/ч':1000/60}, '1 л/с = 60 л/мин. Разделите литры в час на 60, чтобы получить литры в минуту.'],
    ['Момент силы', {'Н·м':1, 'Н·см':0.01, 'Н·мм':0.001, 'кгс·м':9.80665}, '1 Н·м = 100 Н·см = 1 000 Н·мм. Один кгс·м равен 9,80665 Н·м.']
  ];

  function converter(host) {
    host.innerHTML = `<section class="panel math-converter"><h2>Перевод единиц</h2>
      <div class="math-pick">${units.map(([title],i) => `<button class="btn" type="button" data-unit="${i}">${title}</button>`).join('')}</div>
      <div class="math-conv-line">
        <label>Значение<input type="text" inputmode="decimal" maxlength="22" value="10"></label>
        <label>Из<select></select></label>
        <button class="btn" type="button" data-swap aria-label="Поменять единицы местами" title="Поменять единицы местами">⇄</button>
        <label>В<select></select></label>
      </div>
      <output class="math-total" aria-live="polite"></output>
      <p class="muted"></p>
    </section>`;
    const input = host.querySelector('input');
    const [from,to] = host.querySelectorAll('select');
    const result = host.querySelector('output');
    let names, factors;
    const show = n => n.toLocaleString('ru-RU',{maximumSignificantDigits:10, useGrouping:false});
    function calculate() {
      const n = parseNumber(input.value);
      if (!Number.isFinite(n)) {
        result.textContent = 'Введите число от нуля и выше. Дробную часть можно отделить запятой или точкой.';
        return;
      }
      const a = names[from.value], b = names[to.value];
      const factor = factors[a] / factors[b];
      const val = n * factor;
      const approximate = val !== Number(show(val).replace(',','.')) || [a,b].includes('psi');
      const sign = approximate ? '≈' : '=';
      const calc = factor < 1 ? '÷ ' + show(1/factor) : '× ' + show(factor);
      result.innerHTML = `<strong>${show(n)} ${a} ${sign} ${show(val)} ${b}</strong>
        <span>${show(n)} ${calc} ${sign} ${show(val)}</span>`;
    }
    function choose(i) {
      factors = units[i][1];
      names = Object.keys(factors);
      from.innerHTML = options(names,0);
      to.innerHTML = options(names,1);
      host.querySelector('p').textContent = units[i][2];
      host.querySelectorAll('[data-unit]').forEach(btn => {
        btn.classList.toggle('light', +btn.dataset.unit === i);
        btn.setAttribute('aria-pressed', +btn.dataset.unit === i);
      });
      calculate();
    }
    host.querySelectorAll('[data-unit]').forEach(btn => btn.onclick = () => choose(+btn.dataset.unit));
    host.querySelector('[data-swap]').onclick = () => {
      const a = from.value;
      from.value = to.value;
      to.value = a;
      calculate();
    };
    input.oninput = from.onchange = to.onchange = calculate;
    choose(0);
  }

  function multiplicationTable() {
    const nums = range(10).map(i=>i+1);
    return `<details class="math-table"><summary>Таблица умножения</summary>
      <p>Выберите строку и столбец. На пересечении найдёте результат.</p>
      <table><thead><tr><th>×</th>${nums.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead>
      <tbody>${nums.map(i=>`<tr><th scope="row">${i}</th>${nums.map(j=>`<td>${j*i}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </details>`;
  }

  window.renderMath = function(root, id) {
    const {get, set, icon, esc, shuffle, modal} = window.Lab;
    const saved = get('math', {}) || {};
    const validIds = topic => find(topic);
    const passed = new Set(Array.isArray(saved.passed) ? saved.passed.filter(validIds) : []);
    const solved = new Set(Array.isArray(saved.solved) ? saved.solved : []);
    const current = { ...saved.current };
    const tests = { ...saved.tests };
    const series = { ...saved.series };
    const row = () => series[active.id] || [];
    const needed = 3;
    let active = find(id) || (id === 'scales' && find('ruler')) || find(saved.topic) || topics[0];
    let tab = id === 'converter' ? 'converter' : byName(active.group);
    let shown = 0, response = null, exam = false;
    const save = () => set('math',{topic:active.id, passed:[...passed], solved:[...solved], current, tests, series});
    const training = () =>
      Number.isInteger(current[active.id]) && current[active.id]>=0 && current[active.id]<trainingSize ?
        current[active.id] : 0;
    const exercise = () => exam ? tests[active.id] : training();
    const key = i => active.id + ':' + i;
    const inGroup = name => topics.filter(t => t.group === name);
    const complete = t => passed.has(t.id);
    const jump = (t, mode = byName(t.group)) => {
      active = t;
      tab = mode;
      exam = false;
      shown = 0;
      response = null;
      save();
      render();
      if (root.getBoundingClientRect().top < -100) root.scrollIntoView({block:'start'});
    };
    function startExam() {
      const pool = range(active.tasks.length-trainingSize).map(i => i+trainingSize);
      const fresh = pool.filter(i => tests[active.id] !== i && (row().length===needed || !row().includes(i)));
      const untried = fresh.filter(i => !solved.has(key(i)));
      tests[active.id] = shuffle(untried.length ? untried : fresh.length ? fresh : pool)[0];
      response = null;
      exam = true;
      shown = 0;
      save();
      render();
      root.querySelector('.math-practice').scrollIntoView({block:'nearest'});
    }
    function nextExercise() {
      if (exam) return startExam();
      current[active.id] = (training()+1) % trainingSize;
      shown = 0;
      response = null;
      save();
      render();
    }
    function catalogue() {
      return `<div class="math-catalogue">${groupsOfTopics.map(g => `<section class="panel"><h3>${g}</h3>
        ${inGroup(g).map(t => `<button data-topic="${t.id}"><span>${number(t)}</span>${t.title}
          ${complete(t) ? `<span class="math-mark" aria-label="Зачёт">${icon('check',17)}</span>` : icon('next',16)}
        </button>`).join('')}</section>`).join('')}</div>`;
    }
    function picker() {
      if (tab === 'scales') {
        return `<div class="math-pick">${inGroup(tools).map(t => `<button data-topic="${t.id}" aria-pressed="${t === active}" class="btn ${t===active?'light':''}">
          ${t.title}${complete(t)?icon('check',16):''}</button>`).join('')}</div>`;
      }
      return `<div class="math-selector">
        <button class="btn" data-previous aria-label="Предыдущая тема" ${number(active)===1?'disabled':''}>${icon('back',18)}</button>
        <select aria-label="Тема занятия" data-select>
          ${groupsOfTopics.map(g=>`<optgroup label="${g}">${inGroup(g).map(t=>`<option value="${t.id}" ${t===active?'selected':''}>${complete(t)?'✓ ':''}${number(t)}. ${t.title}</option>`).join('')}</optgroup>`).join('')}
        </select>
        <button class="btn" data-next aria-label="Следующая тема" ${number(active)===topics.length?'disabled':''}>${icon('next',18)}</button>
      </div>`;
    }
    function lesson() {
      const progress = range(trainingSize).filter(i=>solved.has(key(i))).length;
      return `<div class="math-study"><section class="panel math-lesson">
        <div class="eyebrow">Шаг ${number(active)} из ${topics.length} · ${active.group}</div>
        <h2>${active.title}</h2>
        <p>${active.theory}</p>
        <p class="math-rule">${active.rule}</p>
        ${['multiply','divide','fraction','square','sqrt','area'].includes(active.id) ? multiplicationTable() : ''}
        </section><div class="panel math-check">
          <div class="math-status"><strong>Практика</strong><span>${progress} из ${trainingSize} решено</span></div>
          <div class="math-bars" aria-hidden="true">${range(trainingSize).map(i=>`<span class="${solved.has(key(i))?'done':''}"></span>`).join('')}</div>
          <p>${complete(active)?'Зачёт сохранён. Новый контроль состоит из трёх разных задач подряд.':'Для зачёта решите три разные задачи подряд без подсказок. После ошибки серия начинается заново.'}</p>
          <p>Серия без ошибок · ${row().length} из 3</p>
          <button class="btn light" data-exam>${icon(complete(active)?'check':'flag',17)}${complete(active)?'Повторить контроль':'Контроль без подсказок'}</button>
        </div>
      </div>`;
    }
    function practice() {
      const question = active.tasks[exercise()];
      const done = response !== null;
      const instrument = active.group === tools;
      return `<section class="panel math-practice">
        <div class="math-status">
          <span class="eyebrow">${exam?'Контроль · '+active.title+' · '+row().length+'/3':'Практика · Пример '+(exercise()+1)+' из '+trainingSize}</span>
          ${exam?'<button data-return>К уроку</button>':done?'':`<button data-another>Другой пример ${icon('next',15)}</button>`}
        </div>
        <h3>${question.question}</h3>
        ${question.diagram ? `<figure class="math-art ${active.id === 'gauge'?'math-gauge':''}">${question.diagram}
          ${instrument?'<button type="button" class="math-zoom" data-zoom>Увеличить шкалу</button>':''}</figure>`:''}
        ${done ? `<div role="status" class="math-response ${response.correct?'math-ok':'math-retry'}">
          <strong>${response.correct ? (exam&&row().length===needed?'Зачёт! ':'Верно! ') + unitText(question.answer,question.unit) :
            `Ответ ${unitText(response.value,question.unit)} не подошёл. Нужно ${unitText(question.answer,question.unit)}.`}</strong>
          ${exam?`<p>${response.correct?(row().length===needed?'Три разных примера решены подряд. Зачёт сохранён.':'Без ошибок — '+row().length+' из 3. Решите следующий пример.'):'Серия обнулилась. Разберите решение и попробуйте другой пример.'}</p>`:''}</div>` :
          `<form novalidate>
            <label for="math-answer">Ваш ответ${question.unit?', '+question.unit:''}</label>
            <div class="math-input"><input type="text" id="math-answer" maxlength="22" inputmode="decimal" autocomplete="off" placeholder="Введите число" aria-describedby="math-error"><button type="submit" class="btn primary">Проверить</button></div>
            <p id="math-error" role="status"></p>
          </form>`}
        ${!exam || done ? '<div class="math-help"></div>':''}
        ${done ? `<button class="text-link" data-math-card>Разобрать в карточках</button><div class="math-pick">
          ${exam && response.correct && row().length===needed && number(active)<topics.length ? `<button class="btn primary" data-next>Следующая тема ${icon('next',17)}</button>`:''}
          <button class="btn ${exam&&response.correct?'':'primary'}" data-another>${exam?(response.correct?(row().length===needed?'Новая серия':'Следующий пример'):'Начать заново'):'Следующий пример'}</button>
        </div>`:''}
      </section>`;
    }

    function help() {
      const box = root.querySelector('.math-help');
      if (!box) return;
      const steps = active.tasks[exercise()].steps;
      box.innerHTML = `<ol>${steps.slice(0,shown).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
        <div class="math-pick">
        ${shown < steps.length ? `<button class="text-link" data-hint>${icon('book',16)} ${shown?'Следующий шаг':'Разобрать по шагам'} · ${shown+1}/${steps.length}</button>` : ''}
        ${!response && !exam ? `<button class="text-link" data-calc>${icon('math',16)} Калькулятор</button>` : ''}
        </div>`;
      const hint = box.querySelector('[data-hint]');
      if (hint) hint.onclick = () => {
        shown++;
        help();
        const last = box.querySelector('li:last-child');
        last.setAttribute('tabindex','-1');
        last.focus({preventScroll:true});
        last.scrollIntoView({block:'nearest'});
      };
      const calc = box.querySelector('[data-calc]');
      if (calc) calc.onclick = calculator;
    }

    function calculator() {
      const body = modal('Калькулятор', `<form class="math-calc">
        <div class="math-calc-row">
          <input type="text" aria-label="Первое число" maxlength="15" inputmode="decimal" placeholder="Число">
          <select aria-label="Действие">${options(['+','−','×','÷','²','√'],0)}</select>
          <input type="text" aria-label="Второе число" maxlength="15" inputmode="decimal" placeholder="Число">
          <button type="submit" class="btn primary">=</button>
        </div>
        <output class="math-total" aria-live="polite">Введите числа и выберите действие.</output>
        <p class="muted">Для квадрата или корня достаточно первого числа. При расчётах используйте запятую или точку.</p></form>`);
      const [a,b] = body.querySelectorAll('input');
      const op = body.querySelector('select'), out = body.querySelector('output');
      const clear = () => {out.textContent = 'Нажмите «=», чтобы получить результат.';};
      op.onchange = () => {b.hidden = +op.value > 3; clear();};
      a.oninput = b.oninput = clear;
      body.querySelector('form').onsubmit = e => {
        e.preventDefault();
        const x = parseNumber(a.value), y = parseNumber(b.value);
        const i = +op.value;
        if (!Number.isFinite(x) || (i<4 && !Number.isFinite(y))) {
          out.textContent = 'Введите числа от нуля и выше.'; return;
        }
        if (i===3 && y===0) {out.textContent='На ноль делить нельзя.';return;}
        const answer = [x+y,x-y,x*y,x/y,x*x,Math.sqrt(x)][i];
        const expression = i===4 ? `${fmt(x)}²` : i===5 ? `√${fmt(x)}` : `${fmt(x)} ${op.selectedOptions[0].text} ${fmt(y)}`;
        out.textContent = expression + (Number(answer.toFixed(9))===answer?' = ':' ≈ ') + fmt(answer);
      };
      a.focus();
    }

    function render() {
      const tabs = [['study','Занятия'],['scales','Чтение шкал'],['converter','Конвертер единиц'],['all','Все темы']];
      root.innerHTML = `<div class="math-wrap">
        <div class="tabs math-tabs">
          ${tabs.map(([k,name])=>`<button type="button" data-tab="${k}" aria-pressed="${k===tab}" class="${k===tab?'active':''}">${name}</button>`).join('')}
          <span>${icon('flag',16)} Зачтено тем · ${passed.size} из ${topics.length}</span>
        </div>
        ${tab==='converter'?'<div class="math-util"></div>':tab==='all'?catalogue():
          `${picker()}<div class="math-columns ${exam?'math-exam':''}">${exam?'':lesson()}${practice()}</div>`}
      </div>`;
      const on = (selector,fn) => root.querySelectorAll(selector).forEach(btn=>btn.onclick=()=>fn(btn));
      on('[data-tab]', btn => {
        const next = btn.dataset.tab;
        if (tab===next && !exam) return;
        jump(next==='scales' && active.group !== tools ? find('ruler') : active,next);
      });
      on('[data-topic]',btn=>jump(find(btn.dataset.topic)));
      if (tab==='converter') return converter(root.querySelector('.math-util'));
      if (tab==='all') return;
      const select = root.querySelector('[data-select]');
      if (select) select.onchange = ()=>jump(find(select.value),'study');
      on('[data-previous]',()=>jump(topics[number(active)-2],'study'));
      on('[data-next]',()=>jump(topics[number(active)], tab==='study'?'study':undefined));
      on('[data-exam]',startExam);
      on('[data-math-card]',()=>{
        const q=active.tasks[exercise()];
        Memo.open({context:'Математика · '+active.title,question:q.diagram?'Как решать задачи по теме «'+active.title+'»? Что проверить на шкале или рисунке?':q.question,answer:q.diagram?active.rule+' '+active.theory:q.steps.join(' ')+' Ответ — '+unitText(q.answer,q.unit),source:'#math/'+active.id});
      });
      on('[data-return]',()=>jump(active,tab));
      on('[data-another]',nextExercise);
      on('[data-zoom]',()=>modal(active.title, `<p class="muted">На узком экране сдвигайте шкалу в сторону.</p>
        <div class="math-expanded" tabindex="0">${active.tasks[exercise()].diagram}</div>`));
      help();
      const form = root.querySelector('form');
      if (!form) return;
      const input = form.querySelector('input');
      const error = form.querySelector('#math-error');
      input.oninput = () => {error.textContent = ''; input.removeAttribute('aria-invalid');};
      form.onsubmit = e => {
        e.preventDefault();
        const value = parseNumber(input.value);
        if (!Number.isFinite(value)) {
          input.setAttribute('aria-invalid','true');
          error.textContent = 'Введите число без единицы измерения. Дробную часть можно отделить точкой или запятой.';
          input.focus();
          return;
        }
        const i = exercise();
        const correct = value === active.tasks[i].answer;
        if(exam){
          const prev=row().length===needed?[]:row();
          series[active.id]=correct?[...new Set([...prev,i])]:[];
        }
        if (correct) {
          solved.add(key(i));
          if (exam && row().length===needed) passed.add(active.id);
        } else if (!exam) {
          error.textContent = 'Пока не сходится. Попробуйте ещё раз или разберите решение по шагам.';
          input.select();
          return;
        }
        shown = active.tasks[i].steps.length;
        response = {value,correct};
        save();
        render();
        root.querySelector('.math-response').scrollIntoView({block:'nearest'});
      };
    }
    render();
  };
})();

