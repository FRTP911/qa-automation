import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outName = 'Звіт_Лабораторна_6.pdf';

const readText = (rel) =>
  fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const listing = (rel) => `<pre class="code"><code>${esc(readText(rel))}</code></pre>`;

const image = (name, caption) => {
  const file = path.join(root, 'report', 'screenshots', name);
  if (fs.existsSync(file)) {
    const ext = path.extname(name).slice(1) || 'png';
    const b64 = fs.readFileSync(file).toString('base64');
    return `<figure><img src="data:image/${ext};base64,${b64}" alt="${esc(
      caption,
    )}"/><figcaption>${esc(caption)}</figcaption></figure>`;
  }
  return `<figure><div class="placeholder">Скріншот «${esc(
    caption,
  )}» ще не додано. Очікується файл <code>report/screenshots/${esc(
    name,
  )}</code>.</div></figure>`;
};

const experiment = JSON.parse(
  fs.readFileSync(path.join(root, 'report', 'experiment-results.json'), 'utf8'),
);

const experimentRows = experiment.rows
  .map(
    (r) =>
      `<tr><td>${esc(r.label)}</td><td class="num">${r.failed} / ${
        experiment.repeats
      }</td><td class="num">${r.totalSec.toFixed(1)} с</td></tr>`,
  )
  .join('\n');

const css = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
body {
  font-family: 'Segoe UI', Arial, sans-serif;
  color: #1b1b1b;
  line-height: 1.55;
  font-size: 11.5pt;
  margin: 0;
  padding: 0 16mm;
}
h1, h2, h3 { color: #0b3d66; line-height: 1.25; }
h2 {
  border-bottom: 2px solid #0b3d66;
  padding-bottom: 5px;
  margin: 8px 0 14px;
  font-size: 17pt;
}
h3 { font-size: 13pt; margin: 18px 0 8px; }
p { margin: 8px 0; text-align: justify; }
ul, ol { margin: 8px 0 8px 4px; padding-left: 20px; }
li { margin: 4px 0; }
section.page { page-break-before: always; padding-top: 6mm; }
.title-page {
  height: 263mm;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  page-break-after: always;
  padding: 0 8mm;
}
.title-page .top { font-size: 12pt; line-height: 1.6; margin-bottom: 40px; }
.title-page .lab { font-size: 20pt; font-weight: 700; color: #0b3d66; margin: 10px 0; }
.title-page .topic { font-size: 13pt; font-style: italic; max-width: 150mm; margin: 8px 0 26px; }
.title-page .variant {
  font-size: 12pt; border: 1px solid #0b3d66; border-radius: 6px;
  padding: 10px 16px; max-width: 160mm; background: #f2f7fb;
}
.title-page .authors { margin-top: 48px; font-size: 12pt; line-height: 1.7; text-align: left; }
.title-page .year { margin-top: 40px; font-size: 12pt; }
code { font-family: Consolas, 'Courier New', monospace; font-size: 0.92em; }
pre.code {
  background: #f6f8fa;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  padding: 10px 12px;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 8.4pt;
  line-height: 1.38;
  white-space: pre-wrap;
  word-break: break-word;
  margin: 10px 0 16px;
  page-break-inside: avoid;
}
table { border-collapse: collapse; width: 100%; margin: 12px 0 16px; }
th, td {
  border: 1px solid #8a97a3;
  padding: 6px 9px;
  vertical-align: top;
  font-size: 10.2pt;
}
th { background: #e8eff5; text-align: left; }
td.num { text-align: center; font-variant-numeric: tabular-nums; }
figure { margin: 14px 0 18px; page-break-inside: avoid; }
figure img { width: 100%; border: 1px solid #b8c2cc; border-radius: 5px; }
figcaption { font-size: 9.4pt; color: #555; margin-top: 5px; font-style: italic; }
.placeholder {
  border: 2px dashed #b23c3c;
  color: #b23c3c;
  background: #fdf1f1;
  border-radius: 6px;
  padding: 26px 16px;
  text-align: center;
  font-size: 10.5pt;
}
.note {
  border-left: 4px solid #0b3d66;
  background: #f2f7fb;
  padding: 9px 14px;
  margin: 12px 0;
  font-size: 10.6pt;
}
.repo {
  font-family: Consolas, monospace;
  font-size: 11pt;
  background: #f6f8fa;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  padding: 10px 14px;
  word-break: break-all;
}
.tag { font-weight: 600; color: #0b3d66; }
.small { font-size: 9.5pt; color: #555; }
`;

const titlePage = `
<div class="title-page">
  <div class="top">
    Міністерство освіти і науки України<br/>
    Державний вищий навчальний заклад<br/>
    «Ужгородський національний університет»
  </div>
  <div>Дисципліна «Автоматизація тестування»</div>
  <div>Спеціальність 121 «Інженерія програмного забезпечення»</div>
  <div class="lab">ЛАБОРАТОРНА РОБОТА № 6</div>
  <div class="topic">
    Основи автоматизації тестування вебінтерфейсу.<br/>
    Локатори, взаємодія з елементами та механізм очікування
  </div>
  <div class="variant">
    <b>Варіант:</b> Бічне меню — відкриття, перевірка складу пунктів,
    вихід із системи через «Logout» із поверненням на сторінку входу
  </div>
  <div class="authors">
    Виконав: <b>Рущак Сергій</b><br/>
    Група: <b>4</b><br/>
    Керівник: викладач дисципліни «Автоматизація тестування»
  </div>
  <div class="year">2026 р.</div>
</div>
`;

const intro = `
<section class="page">
  <h2>1. Мета роботи та вихідні дані</h2>
  <p>
    <b>Мета роботи.</b> Набути навичок автоматизації сценаріїв взаємодії з
    вебінтерфейсом засобами Playwright: добирати стійкі локатори, працювати з
    формами, списками та динамічним вмістом, застосовувати твердження
    очікування замість явних пауз, користуватися засобами діагностики.
  </p>
  <p>
    <b>Об'єкт тестування.</b> Навчальний демонстраційний магазин Swag Labs
    (<a href="https://www.saucedemo.com">https://www.saucedemo.com</a>).
    Застосунок має сторінку входу, каталог товарів із сортуванням, кошик і
    процес оформлення замовлення. Для входу використано користувача
    <code>standard_user</code> (пароль <code>secret_sauce</code>), а для
    експерименту з очікуванням — <code>performance_glitch_user</code>.
  </p>
  <p>
    <b>Інструмент.</b> Playwright Test (TypeScript), браузери Chromium і
    Firefox. Проєкт інтегровано в наявний репозиторій курсу: конфігурація
    Playwright винесена в <code>playwright.config.ts</code>, тести — у каталозі
    <code>tests</code> (файли <code>*.spec.ts</code>), щоб не конфліктувати з
    наявними unit-тестами Vitest (<code>*.test.ts</code>).
  </p>
  <h3>Структура проєкту (додана в межах роботи)</h3>
  ${listing('playwright.config.ts')}
  <div class="note">
    <b>Важлива деталь.</b> Swag Labs розмічає елементи атрибутом
    <code>data-test</code>, тоді як <code>getByTestId()</code> за
    замовчуванням шукає <code>data-testid</code>. Тому в конфігурації
    вказано <code>testIdAttribute: 'data-test'</code> — інакше локатори за
    тестовим атрибутом не знаходили б елементів.
  </div>
  <h3>Файл тестових даних</h3>
  ${listing('tests/data.ts')}
</section>
`;

const locators = `
<section class="page">
  <h2>2. Дослідження локаторів (крок 2)</h2>
  <p>
    Поле імені користувача на сторінці входу досліджено засобами розробника та
    інспектором <code>npx playwright codegen</code>. Нижче — п'ять способів
    знайти цей елемент і аналіз того, які зміни в застосунку зламають кожен
    локатор.
  </p>
  <table>
    <thead>
      <tr><th style="width:24%">Спосіб</th><th style="width:38%">Локатор</th><th>Що зламає локатор</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>За роллю</td>
        <td><code>page.getByRole('textbox', { name: 'Username' })</code></td>
        <td>Зміна доступного імені поля (aria-label / placeholder), зміна типу поля з <code>text</code> на інший, через що втрачається роль <code>textbox</code>.</td>
      </tr>
      <tr>
        <td>За текстом-підказкою</td>
        <td><code>page.getByPlaceholder('Username')</code></td>
        <td>Зміна або локалізація тексту placeholder; водночас це найпростіший і досить стійкий варіант для форми.</td>
      </tr>
      <tr>
        <td>За тестовим атрибутом</td>
        <td><code>page.getByTestId('username')</code> (за <code>testIdAttribute: 'data-test'</code>)</td>
        <td>Видалення або перейменування <code>data-test="username"</code>. Потребує домовленості з розробниками, зате не залежить від оформлення й локалізації.</td>
      </tr>
      <tr>
        <td>За CSS-селектором</td>
        <td><code>page.locator('#user-name')</code></td>
        <td>Зміна <code>id</code> під час рефакторингу розмітки. Селектори за класами оформлення (<code>.input_error</code> тощо) ламаються від будь-якої зміни стилів.</td>
      </tr>
      <tr>
        <td>За XPath</td>
        <td><code>page.locator('//input[@name="user-name"]')</code></td>
        <td>Зміна атрибута <code>name</code>; позиційні XPath на кшталт <code>//div[2]/input[1]</code> ламаються від додавання будь-якого сусіднього елемента.</td>
      </tr>
    </tbody>
  </table>
  <div class="note">
    <b>Висновок за ієрархією стійкості.</b> Найстійкішими є локатори за роллю
    та тестовим атрибутом: перші спираються на семантику й доступність
    інтерфейсу, другі — на явний контракт із розробниками. Локатори за
    текстом/placeholder зручні для форм, але залежать від локалізації.
    CSS- і особливо позиційні XPath-локатори найкрихкіші, тому в тестах вони
    використовуються лише за відсутності альтернативи.
  </div>
</section>
`;

const loginCatalog = `
<section class="page">
  <h2>3. Лістинги тестів входу та роботи з каталогом (кроки 3–4)</h2>
  <h3>3.1. Сценарії входу до системи — <code>tests/login.spec.ts</code></h3>
  ${listing('tests/login.spec.ts')}
  <p class="small">
    У негативному сценарії перевіряється не лише поява повідомлення, а й
    відсутність переходу до каталогу — інакше тест пропустив би дефект, за
    якого помилка показується, але користувач усе одно потрапляє до системи.
  </p>
  <h3>3.2. Робота з каталогом товарів — <code>tests/inventory.spec.ts</code></h3>
  ${listing('tests/inventory.spec.ts')}
  <p class="small">
    Для звуження набору елементів використано <code>filter({ hasText })</code>,
    що не залежить від порядку товарів, на відміну від <code>nth()</code>.
  </p>
</section>
`;

const experimentSection = `
<section class="page">
  <h2>4. Експеримент із механізмом очікування (крок 6)</h2>
  <p>
    Для перевірки використано користувача <code>performance_glitch_user</code>,
    у якого застосунок віддає каталог із помітною затримкою. Кожен варіант
    запускався командою
    <code>npx playwright test -c playwright.experiment.config.ts --grep &lt;варіант&gt; --repeat-each=10 --workers=1</code>.
    Вимірювався загальний час прогону 10 повторень та кількість невдалих
    прогонів.
  </p>
  ${listing('experiments/waiting.spec.ts')}
  <h3>4.1. Таблиця результатів</h3>
  <table>
    <thead>
      <tr><th>Варіант</th><th style="width:22%">Невдалих із 10</th><th style="width:22%">Загальний час</th></tr>
    </thead>
    <tbody>
      ${experimentRows}
    </tbody>
  </table>
  <div class="note">
    <b>Додатково.</b> Оскільки пауза 5000 мс усе ще дала одну невдачу (реальна
    затримка появи каталогу коливається близько 5 с і інколи перевищує її), було
    окремо перевірено паузу 8000 мс:
    <b>${experiment.extra.failed} / ${experiment.repeats} невдач</b> за
    <b>${experiment.extra.totalSec.toFixed(1)} с</b>.
  </div>
  <h3>4.2. Висновок щодо явних пауз</h3>
  <p>
    Коротка фіксована пауза (1000 мс) виявилася повністю ненадійною: у всіх
    10 прогонах каталог ще не встигав з'явитися, і одновимірне твердження
    фіксувало проміжний стан. Збільшення паузи до 5000 мс майже вирішує
    проблему, але не усуває її повністю (1 невдача з 10), бо реальна затримка
    варіативна. Надійність досягається лише завдяки паузі із запасом
    (8000 мс), але це приблизно на 40 % довший прогін, ніж з очікувальним
    твердженням.
  </p>
  <p>
    Очікувальне твердження <code>await expect(locator).toHaveCount(6)</code>
    дало <b>0 невдач із 10</b> і завершувалося одразу після появи елементів
    (без «зайвих» секунд запасу). Отже, явна пауза змушує або ризикувати
    стабільністю (коротка пауза), або платити часом (довга пауза). Твердження
    очікування знімає обидві проблеми, тому в роботах курсу
    <code>waitForTimeout</code> не використовується.
  </p>
</section>
`;

const diagnosticsSection = `
<section class="page">
  <h2>5. Діагностика (крок 7)</h2>
  <p>
    Навмисно зламано перевірку кількості товарів (очікувано 7 замість 6) у
    файлі <code>diagnostics/broken-inventory.spec.ts</code> і виконано
    <code>npx playwright test -c playwright.diagnostics.config.ts</code>.
    Playwright зберіг трасування, знімок екрана та контекст помилки, а також
    сформував HTML-звіт.
  </p>
  <h3>5.1. Успішний прогін основного набору</h3>
  ${image('01-terminal.png', 'Успішний прогін основного набору (18 тестів: Chromium + Firefox) у терміналі')}
  <h3>5.2. HTML-звіт</h3>
  ${image('02-html-report.png', 'HTML-звіт останнього прогону (npx playwright show-report)')}
  <h3>5.3. Переглядач трасування</h3>
  <p>
    Трасування відкрито командою
    <code>npx playwright show-trace test-results-diagnostics/.../trace.zip</code>.
    Нижче — три ключові вкладки.
  </p>
  ${image('03-trace-snapshot.png', 'Вкладка стану сторінки (Snapshot/Screenshots) безпосередньо перед невдалим твердженням: каталог містить 6 товарів, а тест очікував 7')}
  <p>
    <span class="tag">Стан сторінки.</span> Вкладка показує DOM і знімок екрана
    на момент невдачі. Тут видно, що в каталозі реально 6 карток товарів, тоді
    як перевірка очікувала 7, — це одразу вказує на помилку в очікуваному
    значенні, а не в застосунку.
  </p>
  ${image('04-trace-network.png', 'Вкладка мережевих запитів (Network): статуси та час відповідей, відсутність помилкових запитів')}
  <p>
    <span class="tag">Мережа.</span> Вкладка мережевих запитів дає змогу
    переконатися, що сторінка завантажилася коректно (усі запити зі статусом
    200) і проблема не пов'язана з помилкою API чи таймаутом. Якби запит
    каталогу повертав помилку, це було б видно саме тут.
  </p>
  ${image('05-trace-console.png', 'Вкладка консолі браузера (Console): повідомлення та помилки JavaScript під час виконання кроку')}
  <p>
    <span class="tag">Консоль.</span> Вкладка консолі показує повідомлення та
    помилки JavaScript. Відсутність критичних помилок підтверджує, що інтерфейс
    працює штатно, а розбіжність — суто в очікуванні тесту.
  </p>
  <div class="note">
    Разом три вкладки дають повну картину: <b>що</b> було на екрані (Snapshot),
    <b>чи</b> коректно відпрацювала мережа (Network) і <b>чи</b> не було збоїв
    у консолі (Console). Це дає змогу швидко відрізнити дефект застосунку від
    дефекту тесту.
  </div>
</section>
`;

const individual = `
<section class="page">
  <h2>6. Індивідуальне завдання: бічне меню (Частина 2)</h2>
  <p>
    <b>Варіант.</b> Бічне меню: відкриття, перевірка складу пунктів, вихід із
    системи через «Logout» із поверненням на сторінку входу. Реалізовано два
    незалежні тести у файлі <code>tests/side-menu.spec.ts</code>. Кожен тест
    самостійно виконує вхід у <code>beforeEach</code>, тому не залежить від
    інших.
  </p>
  ${listing('tests/side-menu.spec.ts')}
  <h3>6.1. Результати виконання</h3>
  <p>
    Локальний запуск <code>npx playwright test tests/side-menu.spec.ts</code>
    (Chromium + Firefox) — <b>усі 4 прогони успішні</b> (2 тести × 2 браузери).
    У складі повного набору ці самі тести також пройшли:
    <code>18 passed</code>.
  </p>
  <p>
    Перевірка складу пунктів виконується за допомогою локаторів
    <code>getByTestId()</code> для кожного пункту та семантичного підрахунку
    ролей у навігаційній області: 4 елементи з роллю <code>button</code>
    («All Items», «Dynamic Catalog», «Logout», «Reset App State») і 1 елемент із
    роллю <code>link</code> («About»). Це враховує особливість поточної версії
    стенда, де пункт «Dynamic Catalog» додано до класичних чотирьох.
  </p>
</section>

<section class="page">
  <h2>7. Обґрунтування вибору локаторів для індивідуального завдання</h2>
  <table>
    <thead>
      <tr><th style="width:34%">Елемент / дія</th><th>Локатор і обґрунтування</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>Кнопка відкриття меню</td>
        <td><code>getByRole('button', { name: 'Open Menu' })</code> — семантичний локатор за роллю та доступним ім'ям; не залежить від класів оформлення й реагує на реальну доступність кнопки.</td>
      </tr>
      <tr>
        <td>Пункти меню</td>
        <td><code>getByTestId('inventory-sidebar-link')</code> та інші <code>data-test="*-sidebar-link"</code> — стабільний контракт із розробниками, стійкий до змін розмітки й локалізації.</td>
      </tr>
      <tr>
        <td>Перевірка складу</td>
        <td><code>getByRole('navigation')</code> + <code>getByRole('button')</code> / <code>getByRole('link')</code> — підрахунок пунктів за семантикою, без CSS-класів оформлення.</td>
      </tr>
      <tr>
        <td>Вихід із системи</td>
        <td><code>getByRole('button', { name: 'Logout' })</code> — роль і текст пункту; стійко до зміни позиції в меню.</td>
      </tr>
      <tr>
        <td>Перевірка виходу</td>
        <td><code>expect(page).toHaveURL('https://www.saucedemo.com/')</code>, <code>getByRole('button', { name: 'Login' })</code>, <code>getByTestId('username')</code> — перевіряється спостережуваний результат (повернення на форму входу), а не факт натискання.</td>
      </tr>
    </tbody>
  </table>
  <p>
    CSS-селектори за класами оформлення (наприклад, <code>.bm-item-list</code>,
    <code>.bm-item</code>) використовувалися лише під час дослідження сторінки
    в інспекторі, але не в тестах: вони крихкі до змін стилів. У всіх
    твердженнях застосовано очікувальні перевірки
    (<code>toHaveURL</code>, <code>toHaveCount</code>, <code>toHaveText</code>,
    <code>toBeVisible</code>) без жодного <code>waitForTimeout</code>.
  </p>
  <h2>8. Посилання на репозиторій</h2>
  <p>Проєкт розміщено в репозиторії курсу (гілка <code>lab6</code>):</p>
  <div class="repo">https://github.com/FRTP911/qa-automation/tree/lab6</div>
</section>
`;

const conclusions = `
<section class="page">
  <h2>9. Висновки</h2>
  <p>
    У ході роботи розгорнуто проєкт Playwright Test, досліджено стратегії
    локації елементів, реалізовано позитивні й негативні сценарії входу,
    автоматизовано роботу з каталогом (сортування, додавання та видалення
    товарів) і виконано індивідуальне завдання з бічним меню. Усі 18 тестів
    основного набору (Chromium і Firefox) проходять успішно.
  </p>
  <p>
    Експеримент із механізмом очікування підтвердив: фіксована пауза 1000 мс
    дає 10 невдач із 10, пауза 5000 мс — 1 невдачу з 10, а очікувальне
    твердження — 0 невдач. Щоб зробити паузу надійною, її довелося збільшити до
    8000 мс, що помітно збільшило загальний час. Отже, очікувальні твердження є
    і надійнішими, і ефективнішими за явні паузи.
  </p>
  <p>
    Основними труднощами були: (1) невідповідність тестового атрибута —
    стенд використовує <code>data-test</code>, тому знадобилося налаштувати
    <code>testIdAttribute</code>; (2) клієнтський рендеринг SPA — URL
    змінюється раніше за вміст, через що наївні паузи й читання «в один момент»
    дають нестабільні результати; (3) семантика пунктів меню — частина пунктів
    має роль <code>button</code>, а «About» — роль <code>link</code>, що
    враховано під час підрахунку складу; (4) поточна версія стенда містить
    додатковий пункт «Dynamic Catalog», тому очікуваний склад меню оновлено.
    Усі труднощі подолано завдяки стійким локаторам (роль / тестовий атрибут)
    та твердженням очікування, а засоби діагностики (трасування, HTML-звіт,
    мережа й консоль) дали змогу швидко локалізувати причини збоїв.
  </p>
</section>
`;

const html = `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="utf-8"/>
  <title>Звіт — Лабораторна робота №6</title>
  <style>${css}</style>
</head>
<body>
  ${titlePage}
  ${intro}
  ${locators}
  ${loginCatalog}
  ${experimentSection}
  ${diagnosticsSection}
  ${individual}
  ${conclusions}
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });
const outPath = path.join(root, outName);
await page.pdf({
  path: outPath,
  format: 'A4',
  printBackground: true,
  margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' },
  displayHeaderFooter: true,
  headerTemplate: '<div></div>',
  footerTemplate:
    '<div style="width:100%;font-size:9px;color:#888;text-align:center;">' +
    'Звіт з лабораторної роботи №6 — стор. <span class="pageNumber"></span> / ' +
    '<span class="totalPages"></span></div>',
});
await browser.close();
console.log('PDF saved:', outName);
