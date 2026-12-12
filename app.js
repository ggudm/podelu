const icons = {
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="m9 14-5-5 5-5M4 9h10a5 5 0 0 1 0 10h-2"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  desktop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  note: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m5 9v-2a5 5 0 0 0-3-4"/>',
  shield: '<path d="m12 3 7 3v5c0 4.1-2.8 7.7-7 10-4.2-2.3-7-5.9-7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12c5 3 13 3 18 0m-9 1v3"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

const screens = {
  'home-client': {
    name: 'Главная · заказчик', short: 'Для заказчика', role: 'client', path: 'для-заказчиков',
    description: 'Компания выбирает, на каком этапе находится, описывает задачу и переходит к входу по телефону.',
    elements: ['Три сегмента', 'Текстовое описание ситуации', 'Переключатель ролей', 'Возможности сервиса'],
    links: [['Продолжить', 'client-login'], ['Я исполнитель', 'home-provider']],
  },
  'home-provider': {
    name: 'Главная · исполнитель', short: 'Для исполнителя', role: 'provider', path: 'для-исполнителей',
    description: 'Исполнитель знакомится с платформой и открывает вход к заказам.',
    elements: ['Переключатель ролей', 'Кнопка «Получать заказы»', 'Пример заказа с ТЗ'],
    links: [['Получать заказы', 'provider-login'], ['Я заказчик', 'home-client']],
  },
  ...Object.fromEntries([
    ['client-login', 'Вход по телефону', 'Телефон', 'вход', 'Заказчик указывает номер телефона для входа или регистрации.', ['Телефон', 'Подсказка для демовхода'], [['Получить код', 'client-code']]],
    ['client-code', 'Подтверждение телефона', 'Подтверждение телефона', 'код', 'После проверки кода существующий пользователь сразу переходит к данным о бизнесе. У нового запрашивается ФИО.', ['Код подтверждения', 'Изменение номера'], [['Вход', 'client-company'], ['Регистрация', 'client-name']]],
    ['client-name', 'Регистрация · ФИО', 'Регистрация · ФИО', 'регистрация', 'Новый пользователь вводит ФИО после подтверждения телефона.', ['Поле ФИО'], [['Продолжить', 'client-company']]],
    ['client-company', 'Данные о бизнесе', 'Данные о бизнесе', 'бизнес', 'Заказчик может приложить сайт или текст о бизнесе. Оба поля можно пропустить.', ['Сайт компании', 'Описание бизнеса'], [['Отправить заявку', 'client-done']]],
    ['client-done', 'Заявка отправлена · анализ', 'Анализ заявки', 'анализ', 'Ожидание с последовательными этапами. При наличии сайта показывается схематичное превью.', ['Статус заявки', 'Этапы анализа', 'Превью сайта'], [['К вопросам', 'client-brief']]],
    ['client-brief', 'Вопросы о бизнесе', 'Вопросы о бизнесе', 'вопросы', 'Пример опросника с одиночным выбором, несколькими ответами и текстовыми полями.', ['Отрасль', 'Области работы', 'Желаемый результат и дополнительные проблемы'], [['Проверить информацию', 'client-review']]],
    ['client-review', 'Профиль бизнеса и решения', 'Профиль и решения', 'сверка', 'Заказчик сверяет и редактирует информацию. Каждой выявленной проблеме соответствует своё решение.', ['Профиль бизнеса', 'Пары «проблема — решение»', 'Переключатель между проблемами'], [['Утвердить и сформировать ТЗ', 'client-spec']]],
    ['client-spec', 'Формирование ТЗ', 'Формирование ТЗ', 'техническое-задание', 'ТЗ появляется по разделам. Заказчик может править его в чате или вручную, добавить примечания и пожелания по условиям.', ['Текст ТЗ и чат', 'Примечания', 'Диапазоны бюджета и сроков с ориентирами'], [['Подобрать подрядчиков', 'client-match']]],
    ['client-match', 'Подбор подрядчиков', 'Подбор подрядчиков', 'подбор', 'Исполнители отсортированы по релевантности. У каждой рекомендации есть объяснение.', ['Карточки кандидатов', 'Причины рекомендаций', 'Одиночный или множественный выбор'], [['Продолжить на бирже', 'client-exchange']]],
    ['client-exchange', 'Биржа · предложения', 'Биржа · предложения', 'биржа', 'Заказчик выбирает одного или нескольких исполнителей и отправляет им предложение. После отправки он остаётся на бирже.', ['Выбор получателей', 'Статусы предложений', 'Переход на главную по кнопке'], [['Главная заказчика', 'client-dashboard']]],
    ['client-dashboard', 'Главная заказчика после входа', 'Главная после входа', 'главная', 'Точка входа в основной интерфейс заказчика. Содержимое главной будет определено позже.', ['Шапка рабочего пространства', 'Переход на биржу'], [['Биржа', 'client-exchange']]],
  ].map(([id, name, short, path, description, elements, links]) => [id, {name, short, role: 'client', path: 'заказчик/' + path, description, elements, links}])),
  ...providerScreens,
};

const groups = [
  {title: 'Главная', ids: ['home-client', 'home-provider']},
  {title: 'Вход и заявка', ids: ['client-login', 'client-code', 'client-name', 'client-company', 'client-done']},
  {title: 'Диагностика и ТЗ', ids: ['client-brief', 'client-review', 'client-spec']},
  {title: 'Биржа заказчика', ids: ['client-match', 'client-exchange', 'client-dashboard']},
  ...providerGroups,
];
const order = Object.keys(screens);
const roles = {all: 'Все', client: 'Заказчик', provider: 'Исполнитель'};
const $ = selector => document.querySelector(selector);
const product = $('#product');
let current;
let filter = 'all';
let showHotspots = false;
let showInfo = false;
let notificationsOpen = false;
let trail = [];
const collapsed = new Set();
const viewed = new Set(load('podelu-viewed', []).filter(id => order.includes(id)));
const customer = Object.assign({pairs: [], areas: [], selected: [], sent: [], messages: []}, load('podelu-customer', {}));
const demoPhone = '79000000000';
const demoCode = '1234';
const segments = ['Есть боль, но нет решения', 'Есть боль, есть решение', 'Нет проблемы, ищу точки роста'];
let activePair = 0;
let customerTimer;

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The preview remains usable with storage blocked. */ }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
}

function number(index) { return String(index).padStart(2, '0'); }
function code(id) { return 'S' + number(order.indexOf(id) + 1); }
function visibleScreens() { return order.filter(id => filter === 'all' || screens[id].role === filter); }
function home(role) { return 'home-' + role; }
function fromHash() { const id = location.hash.slice(1); return order.includes(id) ? id : 'home-client'; }

function renderViewer() {
  $('#progress-label').textContent = `Просмотрено ${viewed.size} из ${order.length}`;
  $('#progress').max = order.length;
  $('#progress').value = viewed.size;
  $('#filters').innerHTML = Object.entries(roles).map(([id, name]) =>
    `<button data-filter="${id}" aria-pressed="${filter === id}">${name}</button>`).join('');
  const ids = visibleScreens();
  $('#screen-list').innerHTML = groups.map((group, index) => {
    const items = group.ids.filter(id => ids.includes(id));
    if (!items.length) return '';
    const open = !collapsed.has(index);
    return `<div class="screen-group">
      <button class="group-title" data-group="${index}" aria-expanded="${open}" aria-controls="group-${index}">${icon(open ? 'down' : 'right')}<span class="group-code">${number(index + 1)}</span> ${group.title}<span class="group-count">${items.filter(id => viewed.has(id)).length}/${items.length}</span></button>
      <div id="group-${index}" ${open ? '' : 'hidden'}>${items.map(id => `<button class="screen-link" aria-label="${code(id)} ${screens[id].name}" ${current === id ? 'aria-current="page"' : ''} data-go="${id}"><span class="screen-code">${code(id)}</span><span>${screens[id].short}</span>${viewed.has(id) ? `<span class="seen" title="Просмотрено">${icon('check')}</span>` : ''}</button>`).join('')}</div>
    </div>`;
  }).join('');
  const index = ids.indexOf(current);
  $('#screen-title').innerHTML = `<span class="screen-code">${code(current)}</span><span>${screens[current].name}</span>`;
  $('#transport').innerHTML = `
    <button class="back" data-view="back" aria-label="Назад по истории просмотра" title="Назад по истории (B)" ${trail.length ? '' : 'disabled'}>${icon('back')}<span>Назад</span></button>
    <button class="tool-square" data-view="prev" aria-label="Предыдущий экран" ${index > 0 ? '' : 'disabled'}>${icon('left')}</button>
    <span class="count">${index + 1} / ${ids.length}</span>
    <button class="tool-square" data-view="next" aria-label="Следующий экран" ${index < ids.length - 1 ? '' : 'disabled'}>${icon('right')}</button>`;
  $('#address').textContent = screens[current].path;
  $('#preview-index').textContent = `${code(current)} / ${number(order.length)}`;
}

function renderInspector() {
  const screen = screens[current];
  $('#inspector').hidden = !showInfo;
  $('[data-view="info"]').setAttribute('aria-expanded', showInfo);
  if (!showInfo) return;
  $('#inspector').innerHTML = `
    <div class="inspector-head"><span>Описание экрана · ${code(current)}</span><button class="tool-square" data-view="close-info" aria-label="Закрыть описание">${icon('x')}</button></div>
    <h2>${screen.name}</h2><p>${screen.description}</p>
    <h3>Что на экране</h3><ul>${screen.elements.map(item => `<li>${item}</li>`).join('')}</ul>
    <h3>Куда можно перейти</h3>
    ${screen.links.map(([label, to]) => `<button class="jump" data-go="${to}"><span>${label}<br><small>${screens[to].name}</small></span>${icon('arrow')}</button>`).join('')}`;
}

function go(id, {remember = true, replace = false, focus = false} = {}) {
  if (!order.includes(id) || id === current) return;
  if (remember && current) trail.push(current);
  if (filter !== 'all' && screens[id].role !== filter) filter = 'all';
  collapsed.delete(groups.findIndex(group => group.ids.includes(id)));
  current = id;
  viewed.add(id);
  save('podelu-viewed', [...viewed]);
  if (location.hash !== '#' + id) {
    if (replace) history.replaceState(null, '', '#' + id);
    else location.hash = id;
  }
  notificationsOpen = false;
  closeProviderPanel();
  clearTimeout(customerTimer);
  renderViewer();
  const currentLink = $('#screen-list [aria-current="page"]');
  if (currentLink) currentLink.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
  renderInspector();
  renderProduct();
  product.scrollTo({top: 0, behavior: 'instant'});
  if (focus) product.querySelector('h1')?.focus({preventScroll: true});
}

const logo = '<img src="assets/brand.png" alt="ПоДелу">';
function goButton(label, to, style = 'primary', symbol = 'arrow') {
  return `<button type="button" class="${style}" data-go="${to}">${symbol === 'arrowLeft' ? icon(symbol) : ''}${label}${symbol && symbol !== 'arrowLeft' ? icon(symbol) : ''}</button>`;
}
function submit(label, symbol = 'arrow', value = '') {
  return `<button type="submit" class="primary" value="${value}">${label}${icon(symbol)}</button>`;
}
const landing = {
  client: {
    eyebrow: 'ИТ-платформа для бизнеса',
    title: 'От задачи бизнеса',
    accent: 'к ИТ-решению',
    copy: 'Опишите, что мешает компании работать лучше. «ПоДелу» поможет уточнить задачу и найти команду для реализации.',
    benefits: [
      ['note', 'Понятная постановка задачи', 'Начните с описания проблемы. Диагностика помогает уточнить цели и критерии результата.'],
      ['people', 'Подбор исполнителя', 'Изучите компетенции команд и кейсы, похожие на вашу задачу.'],
      ['shield', 'Проверка идеи на пилоте', 'Согласуйте небольшую тестовую задачу и оцените результат перед внедрением.'],
    ],
    steps: [
      ['note', 'Опишите задачу', 'Расскажите своими словами, какой процесс хотите улучшить.'],
      ['user', 'Подтвердите телефон', 'Войдите в аккаунт и при желании расскажите о компании.'],
      ['note', 'Проверьте решение и ТЗ', 'Ответьте на вопросы, согласуйте вводные и выберите подрядчиков.'],
    ],
    questions: [
      ['Нужно ли готовое техническое задание?', 'Достаточно описать проблему и желаемый результат.'],
      ['Когда потребуется авторизация?', 'После описания задачи. Для входа нужен номер телефона.'],
    ],
  },
  provider: {
    eyebrow: 'Для ИТ-команд и специалистов',
    title: 'Новые проекты',
    accent: 'для вашей команды',
    copy: 'Находите проекты с описанной бизнес-задачей и ТЗ. Оценивайте условия и показывайте заказчикам свой опыт.',
    benefits: [
      ['brief', 'Задачи с контекстом', 'Заказчики описывают проблему и ожидаемый результат до выхода проекта на биржу.'],
      ['note', 'Кейсы в профиле', 'Покажите, какую задачу решала команда и что изменилось после внедрения.'],
      ['shield', 'Старт с пилота', 'Команда и заказчик могут согласовать небольшой объём работ и критерии приёмки.'],
    ],
    steps: [
      ['user', 'Войдите по телефону', 'Подтвердите номер для входа или регистрации.'],
      ['people', 'Заполните профиль', 'Укажите услуги и технологии. Кейсы можно добавить позже.'],
      ['brief', 'Откройте биржу', 'Следите за поступлением подходящих заказов.'],
    ],
    questions: [
      ['Кто может присоединиться?', 'ИТ-компании, команды и индивидуальные специалисты. Условия доступа к заказам зависят от юридического статуса.'],
      ['Что добавить в портфолио?', 'Опишите задачу, работу команды и результат. При наличии приложите ссылку.'],
    ],
  },
};

function cards(items) {
  return `<div class="benefits">${items.map(([symbol, title, copy]) => `<article class="benefit"><span class="card-icon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>`;
}

function renderLanding(role) {
  const client = role === 'client';
  const content = landing[role];
  const card = client ? `
    <form class="hero-cta hero-form customer-start" data-customer-form="start">
      <fieldset><legend>С чего начинаем?</legend><div class="segment-choices">${choiceInputs('segment', segments, customer.segment || '', false, true)}</div></fieldset>
      ${customerField('problem', 'Опишите задачу или цель', {multiline: true, required: true, placeholder: 'Например, заявки теряются между почтой и таблицами…'})}
      ${submit('Продолжить')}<small class="small-text">Дальше — вход по номеру телефона</small>
    </form>` : `
    <div class="hero-cta hero-join">
      ${goButton('Получать заказы', 'provider-login')}
    </div>`;
  return `
    <header class="product-header">
      <button class="product-brand" data-target="start" aria-label="ПоДелу, начало страницы">${logo}</button>
      <nav class="page-nav" aria-label="Навигация по странице">
        <button data-target="advantages">О платформе</button><button data-target="steps">Как это работает</button><button data-target="faq">Вопросы</button>
      </nav>
      <div class="role-switch" role="group" aria-label="Роль на платформе">
        <button data-go="home-client" aria-pressed="${client}">Я заказчик</button><button data-go="home-provider" aria-pressed="${!client}">Я исполнитель</button>
      </div>
    </header>
    <div class="product-inner landing" id="start">
      <section class="hero" aria-labelledby="landing-title">
        <div class="hero-art" aria-hidden="true"><i></i><i></i></div>
        <p class="eyebrow">${content.eyebrow}</p>
        <h1 id="landing-title" tabindex="-1">${content.title}<span>${content.accent}</span></h1>
        <p class="hero-copy">${content.copy}</p>
        ${card}
      </section>
      ${client ? '' : providerLandingExample()}
      <section class="section overview" id="advantages"><h2>${client ? 'Что даёт «ПоДелу» бизнесу' : 'Что даёт «ПоДелу» командам'}</h2>${cards(content.benefits)}</section>
      <section class="section" id="steps"><h2>Как это работает</h2>${cards(content.steps)}</section>
      <section class="section" id="faq"><h2>Частые вопросы</h2><div class="faq">${content.questions.map(([question, answer]) => `<details data-action="faq"><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div></section>
    </div>
    <footer class="product-footer">${logo}<span>ИТ-платформа для бизнеса и команд</span><button class="link-button" data-target="start">Наверх</button></footer>`;
}

function appHeader() {
  const extra = `<button class="icon-button" data-action="help" aria-label="Помощь" aria-expanded="false">${icon('info')}</button>`;
  return `<header class="product-header app-top">
    <button class="product-brand" data-go="home-client">${logo}<span class="app-label">Заявка</span></button>
    <div class="app-actions"><button class="icon-button" data-action="notifications" aria-label="Уведомления" aria-expanded="false" aria-controls="notification-panel">${icon('bell')}</button>${extra}</div>
    <div class="notification-panel" id="notification-panel" hidden></div>
  </header>`;
}

const renderers = {
  'home-client': () => renderLanding('client'),
  'home-provider': () => renderLanding('provider'),
  'client-login': renderCustomerPhone,
  'client-code': renderCustomerCode,
  'client-name': renderCustomerName,
  'client-company': renderCustomerCompany,
  'client-done': renderCustomerAnalysis,
  'client-brief': renderCustomerQuestions,
  'client-review': renderCustomerReview,
  'client-spec': renderCustomerSpec,
  'client-match': () => renderCustomerMarket(false),
  'client-exchange': () => renderCustomerMarket(true),
  'client-dashboard': () => customerHeader(true) + '<section class="customer-dashboard" aria-label="Главная заказчика"></section>',
  ...providerRenderers,
};

function renderProduct() {
  product.innerHTML = renderers[current]();
  if (current === 'client-done') runAnalysis();
  if (current === 'client-spec') runSpecification();
}

function switchNearby(direction) {
  const ids = visibleScreens();
  go(ids[ids.indexOf(current) + direction]);
  $(`[data-view="${direction === 1 ? 'next' : 'prev'}"]:enabled`)?.focus();
}

function goBack() { go(trail.pop(), {remember: false}); }

function toggleInfo(value) {
  showInfo = value;
  renderInspector();
  $(showInfo ? '[data-view="close-info"]' : '[data-view="info"]').focus();
}

function panel(action) {
  const open = notificationsOpen !== action;
  notificationsOpen = open ? action : false;
  const element = $('#notification-panel');
  element.hidden = !open;
  product.querySelectorAll('.app-actions [aria-expanded]').forEach(button => {
    button.setAttribute('aria-expanded', open && button.dataset.action === action);
  });
  if (open) element.innerHTML = action === 'help'
    ? '<strong>Помощь с заявкой</strong><p>Используйте кнопку «Назад», чтобы вернуться к предыдущему шагу и изменить ответы.</p>'
    : '<strong>Уведомления</strong><p>Новых уведомлений пока нет.</p>';
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button');
  if (!trigger) return;
  const {go: destination, filter: role, group, view, action, target} = trigger.dataset;
  if (trigger.dataset.providerAction) return handleProviderAction(trigger);
  if (destination) {
    go(destination, {focus: product.contains(trigger)});
    if (trigger.classList.contains('screen-link')) $(`.screen-link[data-go="${current}"]`)?.focus();
  }
  if (role) {
    filter = role;
    if (!visibleScreens().includes(current)) go(home(role));
    else renderViewer();
    $(`[data-filter="${role}"]`).focus();
  }
  if (group !== undefined) {
    const id = Number(group);
    if (collapsed.has(id)) collapsed.delete(id);
    else collapsed.add(id);
    renderViewer();
    $(`[data-group="${id}"]`).focus();
  }
  if (target) {
    if (target === 'start') product.scrollTo({top: 0});
    else document.getElementById(target)?.scrollIntoView({block: 'start'});
  }
  if (view === 'prev') switchNearby(-1);
  if (view === 'next') switchNearby(1);
  if (view === 'back') goBack();
  if (view === 'info') toggleInfo(!showInfo);
  if (view === 'close-info') toggleInfo(false);
  if (view === 'reset') {
    viewed.clear();
    viewed.add(current);
    save('podelu-viewed', [...viewed]);
    renderViewer();
  }
  if (view === 'hotspots') {
    showHotspots = !showHotspots;
    trigger.setAttribute('aria-checked', showHotspots);
    product.classList.toggle('hotspots', showHotspots);
  }
  if (action === 'notifications' || action === 'help') panel(action);
});

product.addEventListener('input', event => {
  const input = event.target;
  if (!input.name || !input.form) return;
  input.setCustomValidity('');
  if (input.form.dataset.providerForm) providerInput(input);
  if (input.form.dataset.customerForm) updateCustomerField(input);
});

product.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if (form.dataset.providerForm) submitProvider(form, event.submitter);
  if (form.dataset.customerForm) submitCustomer(form);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && closeProviderPanel(true)) return;
  if (event.key === 'Escape') {
    if (showInfo) toggleInfo(false);
    else if (notificationsOpen) panel(notificationsOpen);
  }
  if (event.target.closest('input,textarea,select,summary') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (!['arrowleft', 'arrowright', 'i', 'ш', 'b', 'и'].includes(key)) return;
  event.preventDefault();
  if (key === 'arrowleft' || key === 'arrowright') switchNearby(key === 'arrowleft' ? -1 : 1);
  else if (key === 'i' || key === 'ш') toggleInfo(!showInfo);
  else goBack();
});

window.addEventListener('hashchange', () => go(fromHash(), {remember: false, replace: true}));
$('[data-view="info"]').innerHTML = icon('info');
$('#desktop-icon').innerHTML = icon('desktop');

function saveCustomer() { save('podelu-customer', customer); }

function customerField(key, label, options = {}) {
  const {required = false, multiline = false, placeholder = '', type = 'text', value = customer[key] ?? '',
    maxlength = multiline ? 1800 : 240, attributes = ''} = options;
  const common = `name="${key}" placeholder="${placeholder}" ${required ? 'required' : ''} ${attributes}`;
  return `<label class="field"><span>${label}</span>${multiline
    ? `<textarea ${common} maxlength="${maxlength}">${escapeHtml(value)}</textarea>`
    : `<input ${common} type="${type}" maxlength="${maxlength}" value="${escapeHtml(value)}">`}</label>`;
}

function choiceInputs(key, values, selected, multiple = false, required = false) {
  return values.map(value => `<label class="customer-choice">
    <input type="${multiple ? 'checkbox' : 'radio'}" name="${key}" value="${value}" ${required ? 'required' : ''}
      ${multiple ? (selected.includes(value) ? 'checked' : '') : (selected === value ? 'checked' : '')}>
    <span>${value}</span></label>`).join('');
}

function customerHeader(workspace = false) {
  if (!workspace) return appHeader();
  return `<header class="product-header app-top">
    <button class="product-brand" data-go="client-dashboard">${logo}<span class="app-label">Кабинет заказчика</span></button>
    <nav class="customer-nav" aria-label="Рабочее пространство">
      <button data-go="client-dashboard" ${current === 'client-dashboard' ? 'aria-current="page"' : ''}>Главная</button>
      <button data-go="client-exchange" ${current === 'client-exchange' ? 'aria-current="page"' : ''}>Биржа</button>
    </nav>
    <div class="app-actions"><button class="icon-button" data-action="notifications" aria-label="Уведомления" aria-expanded="false" aria-controls="notification-panel">${icon('bell')}</button></div>
    <div class="notification-panel" id="notification-panel" hidden></div></header>`;
}

function customerPage(stage, title, intro, body, {back, wide = false, workspace = false} = {}) {
  return `${customerHeader(workspace)}<div class="customer-page ${wide ? 'customer-wide' : ''}">
    ${back ? `<div class="flow-back">${goButton('Назад', back, 'link-button', 'arrowLeft')}</div>` : ''}
    <header class="customer-page-head">
      <p class="eyebrow">${stage}</p><h1 tabindex="-1">${title}</h1><p class="intro">${intro}</p>
    </header>${body}
  </div>`;
}

function renderCustomerPhone() {
  return customerPage('Вход или регистрация', 'Войдите по телефону', 'Подтвердите номер, чтобы продолжить работу с заявкой.', `
    <form class="customer-card fields" data-customer-form="phone">
      ${customerField('phone', 'Номер телефона', {type: 'tel', required: true, maxlength: 30, placeholder: '+7 (___) ___-__-__', attributes: 'autocomplete="tel"'})}
      <p class="customer-note">Демонстрация. <strong>+7 900 000-00-00</strong> уже есть в базе. Другой тестовый номер покажет регистрацию.</p>
      <div>${submit('Получить код')}</div>
    </form>`, {back: 'home-client'});
}

function renderCustomerCode() {
  return customerPage('Вход или регистрация', 'Подтвердите телефон', customer.phone
    ? `Номер телефона: <strong>${escapeHtml(customer.phone)}</strong>` : 'Сначала укажите номер телефона.', `
    <form class="customer-card fields" data-customer-form="code">
      ${customerField('code', 'Код подтверждения', {value: '', required: true, maxlength: 4, placeholder: '0000', attributes: 'inputmode="numeric" autocomplete="one-time-code"'})}
      <p class="customer-note">Демокод: <strong>${demoCode}</strong>. SMS не отправляется.</p>
      <div>${submit('Подтвердить')} ${goButton('Изменить номер', 'client-login', 'link-button', '')}</div>
    </form>`, {back: 'client-login'});
}

function renderCustomerName() {
  return customerPage('Регистрация заказчика', 'Как вас зовут?', 'Для этого номера создаётся аккаунт. Укажите ФИО представителя компании.', `
    <form class="customer-card fields" data-customer-form="name">
      ${customerField('fullName', 'ФИО', {required: true, placeholder: 'Фамилия Имя Отчество', attributes: 'autocomplete="name"'})}
      <div>${submit('Продолжить')}</div>
    </form>`, {back: 'client-code'});
}

function renderCustomerCompany() {
  return customerPage('Новая заявка', 'Расскажите о компании', 'Сайт и описание помогут собрать контекст. Можно заполнить любое поле или сразу отправить заявку.', `
    <form class="customer-card fields" data-customer-form="company">
      ${customerField('website', 'Сайт компании · необязательно', {maxlength: 500, placeholder: 'company.ru', attributes: 'inputmode="url" autocomplete="url"'})}
      ${customerField('business', 'О бизнесе · необязательно', {multiline: true, placeholder: 'Чем занимается компания, кто её клиенты?'})}
      <div>${submit('Отправить заявку')}</div>
    </form>`, {back: customer.registration ? 'client-name' : 'client-code'});
}

const analysisSteps = ['Разбираем описание задачи', 'Собираем контекст о бизнесе', 'Подбираем уточняющие вопросы'];
function renderCustomerAnalysis() {
  const address = customer.website?.trim();
  return customerPage('Новая заявка', 'Заявка отправлена', 'Готовим вопросы, чтобы уточнить задачу и предложить решение.', `
    <div class="customer-split analysis-layout">
      <section class="customer-card"><h2>Подготовка диагностики</h2>
        <ol class="analysis-steps">${analysisSteps.map(text => `<li><span class="analysis-marker"></span>${text}</li>`).join('')}</ol>
        <progress class="analysis-progress" max="${analysisSteps.length}" value="0" aria-label="Подготовка вопросов"></progress>
        <p class="small-text" data-analysis-status role="status">Начинаем подготовку.</p>
        <div class="form-actions"><button type="button" class="primary" data-go="client-brief" disabled>Перейти к вопросам ${icon('arrow')}</button></div>
      </section>
      <section class="customer-card analysis-context">
        <h2>${address ? 'Сайт компании' : 'Описание задачи'}</h2>
        ${address ? `<div class="analysis-browser"><span>${escapeHtml(address)}</span><div class="analysis-skeleton" aria-hidden="true"><i></i><i></i><i></i><b>↖</b></div></div>
        <p class="small-text">Схематичное превью сайта для демонстрации.</p>`
        : `<p class="analysis-description">${escapeHtml(customer.problem || 'Сайт и описание бизнеса можно пропустить. За основу берём описание задачи и ответы на вопросы.')}</p>`}
      </section>
    </div>`, {back: 'client-company', wide: true});
}

function runAnalysis() {
  const steps = [...product.querySelectorAll('.analysis-steps li')];
  const status = product.querySelector('[data-analysis-status]');
  const fill = product.querySelector('.analysis-progress');
  let step = customer.analysisDone ? steps.length : 0;
  function showStep() {
    steps.forEach((element, index) => {
      element.dataset.state = index < step ? 'done' : index === step ? 'active' : 'waiting';
      element.firstElementChild.innerHTML = index < step ? icon('check') : '';
    });
    fill.value = step;
    status.textContent = analysisSteps[step] || 'Вопросы готовы.';
    if (step === steps.length) {
      customer.analysisDone = true;
      saveCustomer();
      product.querySelector('[data-go="client-brief"]').disabled = false;
      product.querySelector('.analysis-skeleton')?.classList.add('finished');
      return;
    }
    customerTimer = setTimeout(() => { step += 1; showStep(); }, 950);
  }
  showStep();
}

const industries = ['Торговля', 'Услуги', 'Производство', 'ИТ', 'Другая'];
const workAreas = ['Продажи', 'Работа с клиентами', 'Внутренние процессы', 'Аналитика'];
function renderCustomerQuestions() {
  return customerPage('Диагностика', 'Уточним, как работает бизнес', 'Черновой опросник. Ответы нужны, чтобы подготовить профиль компании и решения по выявленным задачам.', `
    <form class="customer-card fields quiz" data-customer-form="questions">
      <div class="summary-box"><strong>Ваше описание</strong><p>${escapeHtml(customer.problem || 'Вы пришли на экран из карты просмотра.')}</p></div>
      <fieldset><legend>В какой отрасли работает компания?</legend><div class="quiz-choices">${choiceInputs('industry', industries, customer.industry || '', false, true)}</div></fieldset>
      <fieldset><legend>Какие направления хотите улучшить?</legend><p class="small-text">Можно выбрать несколько.</p><div class="quiz-choices">${choiceInputs('areas', workAreas, customer.areas, true)}</div></fieldset>
      ${customerField('outcome', 'Как поймёте, что задача решена?', {multiline: true, placeholder: 'Например, обработка заявки занимает 15 минут вместо часа'})}
      ${customerField('moreProblems', 'Есть ещё задачи, которые стоит учесть?', {multiline: true, placeholder: 'По одной задаче на строку. Если других задач нет, оставьте поле пустым.'})}
      <div>${submit('Проверить информацию')}</div>
    </form>`, {back: 'client-done'});
}

function solutionFor(problem) {
  const ideas = [
    [/заяв|лид|продаж|crm/i, 'Собрать заявки в единой очереди, назначать ответственных и отслеживать сроки обработки.'],
    [/отч[её]т|метрик|аналитик|данн/i, 'Объединить данные из рабочих источников и собрать дашборд для ключевых показателей.'],
    [/документ|согласован|договор/i, 'Настроить электронный маршрут документов с ролями, уведомлениями и историей согласований.'],
    [/чат|поддержк|обращен/i, 'Объединить обращения в одном окне и пилотировать автоматическую маршрутизацию.'],
    [/сайт|магазин|каталог/i, 'Собрать прототип ключевого сценария сайта и проверить его на небольшой группе пользователей.'],
  ];
  return ideas.find(([pattern]) => pattern.test(problem))?.[1]
    || 'Описать текущий процесс, проверить главное ограничение и запустить пилот на одном участке работы.';
}

function reviewPairs() {
  return customer.pairs.length ? customer.pairs : [
    {problem: customer.problem || 'Заявки теряются между почтой и таблицами.', solution: solutionFor(customer.problem || 'заявки')},
  ];
}

function prepareReview() {
  const previous = new Map(customer.pairs.map(pair => [pair.source, pair]));
  const problems = [...new Set([customer.problem || 'Уточнить исходную задачу', ...(customer.moreProblems || '').split(/\n+/).map(item => item.trim()).filter(Boolean)])];
  customer.pairs = problems.map(source => previous.get(source) || {source, problem: source, solution: solutionFor(source)});
  const profileSource = JSON.stringify([customer.industry, customer.business, customer.website, customer.areas]);
  if (customer.profileSource !== profileSource) {
    customer.profileSource = profileSource;
    customer.profileIndustry = customer.industry;
    customer.profileBusiness = customer.business || '';
    customer.profileSite = customer.website || '';
    customer.profileAreas = customer.areas.join(', ');
  }
  activePair = 0;
}

function renderReviewPair() {
  const pair = reviewPairs()[activePair] || reviewPairs()[0];
  return `<h2>Предлагаемое решение</h2>
    ${reviewPairs().length > 1 ? `<label class="field"><span>Проблема для просмотра</span><select name="pairIndex">${reviewPairs().map((item, index) => `<option value="${index}" ${index === activePair ? 'selected' : ''}>Проблема ${index + 1} · ${escapeHtml(item.problem.slice(0, 62))}</option>`).join('')}</select></label>` : ''}
    <div class="fields">
      ${customerField('pairProblem', 'Проблема', {value: pair.problem, multiline: true, required: true})}
      ${customerField('pairSolution', 'Решение', {value: pair.solution, multiline: true, required: true})}
    </div>`;
}

function renderCustomerReview() {
  return customerPage('Диагностика', 'Проверьте профиль и решения', 'У каждой проблемы своё решение. Уточните формулировки в карточках перед созданием ТЗ.', `
    <form data-customer-form="review">
      <div class="customer-split review-layout">
        <section class="customer-card fields"><h2>Профиль бизнеса</h2>
          ${customerField('profileIndustry', 'Отрасль', {value: customer.profileIndustry ?? customer.industry ?? 'Услуги'})}
          ${customerField('profileBusiness', 'Чем занимается компания', {multiline: true, placeholder: 'Добавьте краткое описание'})}
          ${customerField('profileSite', 'Сайт компании')}
          ${customerField('profileAreas', 'Направления работы', {value: customer.profileAreas ?? customer.areas.join(', ')})}
        </section>
        <section class="customer-card fields" data-pair-panel>${renderReviewPair()}</section>
      </div>
      <p class="customer-note form-error" data-review-error role="alert" hidden></p>
      <div class="form-actions">${submit('Утвердить и сформировать ТЗ')}</div>
    </form>`, {back: 'client-brief', wide: true});
}

const specificationSections = [
  ['context', 'Контекст и задачи'],
  ['scope', 'Объём работ'],
  ['deliverables', 'Результаты'],
  ['acceptance', 'Критерии приёмки'],
];

function prepareSpecification() {
  const pairs = reviewPairs();
  const source = JSON.stringify([pairs, customer.outcome, customer.profileIndustry, customer.profileBusiness, customer.profileSite, customer.profileAreas]);
  if (customer.specSource === source) return;
  customer.specSource = source;
  const enumerate = transform => pairs.map((pair, index) => `${index + 1}. ${transform(pair)}`).join('\n');
  customer.spec = {
    context: `Отрасль: ${customer.profileIndustry || 'уточнить'}.\n`
      + [customer.profileBusiness, customer.profileSite, customer.profileAreas, enumerate(pair => pair.problem)].filter(Boolean).join('\n'),
    scope: enumerate(pair => pair.solution),
    deliverables: 'Рабочий пилот, инструкция для команды и описание результатов проверки.',
    acceptance: customer.outcome?.trim() || 'Проверить каждый сценарий на согласованных примерах. Заказчик подтверждает, что результат соответствует описанной задаче.',
  };
  customer.specReady = false;
  customer.messages = [];
  customer.selected = [];
}

function renderChatMessages() {
  return customer.messages.map(message => `<p class="chat-message ${message.user ? 'chat-user' : ''}"><strong>${message.user ? 'Вы' : 'Ассистент'}</strong>${escapeHtml(message.text)}</p>`).join('');
}

function rangeField(first, last, label, unit) {
  return `<fieldset class="range-field"><legend>${label}, ${unit}</legend><div class="field-row">
    ${customerField(first, 'От', {type: 'number', placeholder: 'Не указано', attributes: 'min="1" step="1"'})}
    ${customerField(last, 'До', {type: 'number', placeholder: 'Не указано', attributes: 'min="1" step="1"'})}
  </div></fieldset>`;
}

function renderCustomerSpec() {
  const factor = reviewPairs().length;
  const average = (350000 * factor).toLocaleString('ru-RU');
  return customerPage('Техническое задание', 'Сформируйте и уточните ТЗ', 'Проверьте черновик, отредактируйте разделы вручную или через чат и укажите желаемые условия.', `
    <div class="customer-split specification-layout">
      <form class="customer-card fields" data-customer-form="spec">
        <div class="customer-card-heading"><h2>Черновик ТЗ</h2><span class="status-chip" data-spec-status role="status">${customer.specReady ? 'Готово к правкам' : 'Формируем ТЗ'}</span></div>
        <div class="fields spec-sections">${specificationSections.map(([key, title]) => `<div data-spec-section hidden>
          ${customerField('spec-' + key, title, {value: customer.spec?.[key], multiline: true, maxlength: 12000})}</div>`).join('')}</div>
        <div class="fields" data-spec-extra hidden>
          ${customerField('notes', 'Примечания к ТЗ', {multiline: true, placeholder: 'Ограничения, требования к интеграциям или комментарии подрядчику'})}
          <div class="spec-terms">
            <section>${rangeField('priceMin', 'priceMax', 'Желаемый бюджет', '₽')}<p class="small-text">Средняя стоимость по рынку (пример): <strong>${average} ₽</strong>.</p></section>
            <section>${rangeField('weeksMin', 'weeksMax', 'Желаемые сроки', 'недели')}<p class="small-text">Рыночный ориентир (пример): <strong>${4 * factor}–${8 * factor} недель</strong>.</p></section>
          </div>
          <div class="customer-note">Цена и сроки — ваши пожелания. Окончательные условия согласуются с подрядчиком.</div>
          <div>${submit('Подобрать подрядчиков')}</div>
        </div>
      </form>
      <aside class="customer-card spec-chat">
        <h2>Чат по ТЗ</h2>
        <div class="chat-log" data-chat-log role="log" aria-label="Сообщения чата"><p class="chat-message"><strong>Ассистент</strong>Выберите раздел и действие. Я добавлю ваш текст или заменю им содержимое раздела.</p>${renderChatMessages()}</div>
        <form class="fields" data-customer-form="chat">
          <div class="field-row"><label class="field"><span>Раздел</span><select name="section">${specificationSections.map(([key, title]) => `<option value="${key}">${title}</option>`).join('')}</select></label>
            <label class="field"><span>Действие</span><select name="mode"><option value="add">Дополнить</option><option value="replace">Заменить</option></select></label></div>
          ${customerField('message', 'Сообщение', {value: '', multiline: true, required: true, placeholder: 'Например, сохранять историю действий за последние 90 дней'})}
          <button type="submit" class="primary" data-chat-submit disabled>Применить к ТЗ ${icon('arrow')}</button>
        </form>
      </aside>
    </div>`, {back: 'client-review', wide: true});
}

function runSpecification() {
  if (!customer.spec) {
    prepareSpecification();
    for (const [key] of specificationSections) product.querySelector(`[name="spec-${key}"]`).value = customer.spec[key];
  }
  const sections = [...product.querySelectorAll('[data-spec-section]')];
  let index = customer.specReady ? sections.length : 0;
  function showSection() {
    sections.forEach((section, position) => { section.hidden = position >= index; });
    const status = product.querySelector('[data-spec-status]');
    if (index >= sections.length) {
      customer.specReady = true;
      saveCustomer();
      status.textContent = 'Готово к правкам';
      product.querySelector('[data-spec-extra]').hidden = false;
      product.querySelector('[data-chat-submit]').disabled = false;
      return;
    }
    status.textContent = 'Формируем: ' + specificationSections[index][1].toLowerCase();
    customerTimer = setTimeout(() => { index += 1; showSection(); }, 600);
  }
  showSection();
}

const contractors = [
  {id: 'contour', name: 'ООО «Контур Процессов»', initials: 'КП', specialty: 'CRM и автоматизация', keywords: /заяв|лид|продаж|crm|автомат|клиент/i,
    reason: 'Есть опыт объединения заявок из разных каналов и настройки маршрутов обработки в CRM.', baseReason: 'Может провести аудит ручных процессов и собрать пилот автоматизации на одном участке.'},
  {id: 'metric', name: 'ООО «Метричное»', initials: 'М', specialty: 'Аналитика и интеграции', keywords: /аналитик|дашборд|метрик|отч[её]т|данн/i,
    reason: 'Команда собирала отчётность из нескольких источников и умеет настраивать показатели для бизнеса.', baseReason: 'Может описать источники данных и помочь измерить эффект пилота.'},
  {id: 'studio', name: 'ООО «Слой Студия»', initials: 'С', specialty: 'Веб-сервисы и кабинеты', keywords: /веб|сайт|магазин|кабинет|каталог/i,
    reason: 'Есть кейсы создания личных кабинетов и прототипирования пользовательских сценариев.', baseReason: 'Может проверить сценарий на прототипе и провести тест с пользователями.'},
];

function rankedContractors() {
  const source = [customer.profileAreas, ...reviewPairs().map(pair => pair.problem + ' ' + pair.solution),
    customer.spec?.scope, customer.notes].join(' ');
  const ranked = contractors.filter(company => providerCandidateAvailable(company.id)).map(company => {
    const matches = new Set(source.toLowerCase().match(new RegExp(company.keywords.source, 'gi')));
    return {...company, score: matches.size};
  }).sort((a, b) => b.score - a.score);
  const relevant = ranked.filter(company => company.score > 0);
  return relevant.length ? relevant : ranked;
}

function renderCustomerMarket(exchange) {
  const candidates = rankedContractors();
  const companies = exchange ? [...candidates, ...contractors.filter(company =>
    customer.sent.includes(company.id) && !candidates.some(item => item.id === company.id))] : candidates;
  return customerPage(exchange ? 'Кабинет заказчика' : 'Подбор исполнителей', exchange ? 'Биржа подрядчиков' : 'Рекомендованные подрядчики',
    exchange ? 'Выберите получателей и предложите им обсудить ваше ТЗ.' : 'Подбор по содержанию ТЗ. Выберите одного или нескольких подрядчиков для следующего шага.', `
    <form class="fields contractor-form" data-customer-form="${exchange ? 'exchange' : 'match'}">
      <div class="contractor-list">${companies.map((company, index) => {
        const sent = exchange && customer.sent.includes(company.id);
        const picked = customer.selected.includes(company.id) && !sent;
        return `<article class="customer-card contractor-card">
          <span class="contractor-avatar" aria-hidden="true">${company.initials}</span>
          <div class="contractor-info"><div class="contractor-heading"><h2>${company.name}</h2>${index === 0 && !sent ? '<span class="status-chip">Первый в подборе</span>' : ''}</div>
            <p class="small-text">${company.specialty}</p>${providerReputationSummary(company.id)}<p><strong>Почему рекомендуем</strong> · ${company.score ? company.reason : company.baseReason}</p>
          </div>
          ${sent ? '<span class="status-chip status-sent">Предложение отправлено</span>'
            : `<label class="customer-choice pick-company"><input type="checkbox" name="recipients" value="${company.id}" aria-label="Выбрать ${company.name.replaceAll('"', '&quot;')}" ${picked ? 'checked' : ''}><span>Выбрать</span></label>`}
        </article>`;
      }).join('')}</div>
      <div class="customer-card contractor-actions">
        <p data-recipient-status aria-live="polite">${customer.sent.length && exchange ? `Отправлено предложений: ${customer.sent.length}` : `Выбрано подрядчиков: ${customer.selected.filter(id => companies.some(company => company.id === id)).length}`}</p>
        ${exchange ? (companies.some(company => !customer.sent.includes(company.id)) ? submit('Отправить предложение') : '') : submit('Продолжить на бирже')}
      </div>
    </form>`, {back: exchange ? undefined : 'client-spec', wide: true, workspace: exchange});
}

function updateCustomerField(input) {
  const {name, value, form} = input;
  if (name === 'segment') {
    const prompts = [
      'Что сейчас не работает и что хотите изменить?',
      'Опишите проблему и решение, которое хотите внедрить.',
      'Какой результат хотите улучшить и где ищете точки роста?',
    ];
    form.elements.problem.placeholder = prompts[segments.indexOf(value)] || '';
  }
  if (name === 'pairIndex') {
    activePair = Number(value);
    product.querySelector('[data-pair-panel]').innerHTML = renderReviewPair();
    product.querySelector('[name="pairIndex"]').focus({preventScroll: true});
    return;
  }
  if (['code', 'message', 'section', 'mode'].includes(name)) return;
  if (name === 'priceMin') form.elements.priceMax.setCustomValidity('');
  if (name === 'weeksMin') form.elements.weeksMax.setCustomValidity('');
  if (name === 'pairProblem' || name === 'pairSolution') {
    if (!customer.pairs.length) customer.pairs = reviewPairs();
    customer.pairs[activePair][name === 'pairProblem' ? 'problem' : 'solution'] = value;
  } else if (name.startsWith('spec-')) {
    customer.spec[name.slice(5)] = value;
  } else if (name === 'areas' || name === 'recipients') {
    customer[name === 'areas' ? 'areas' : 'selected'] = new FormData(form).getAll(name);
    if (name === 'recipients') form.querySelector('[data-recipient-status]').textContent = `Выбрано подрядчиков: ${customer.selected.length}`;
  } else {
    customer[name] = value;
  }
  saveCustomer();
}

function normalizedPhone(value) {
  if (!/^[\d\s+().-]+$/.test(value)) return '';
  const digits = value.replace(/\D/g, '');
  if (digits.length === 10) return '7' + digits;
  if (digits.length === 11 && /^[78]/.test(digits)) return '7' + digits.slice(1);
  return '';
}

function invalid(input, message) {
  input.setCustomValidity(message);
  input.reportValidity();
}

function submitCustomer(form) {
  const key = form.dataset.customerForm;
  const values = new FormData(form);
  const get = name => String(values.get(name) || '').trim();
  const blank = [...form.elements].find(input => input.required && !get(input.name));
  if (blank) return invalid(blank, 'Заполните это поле.');
  const advance = id => { saveCustomer(); go(id, {focus: true}); };
  switch (key) {
    case 'start': {
      customer.segment = get('segment');
      customer.problem = get('problem');
      const start = JSON.stringify([customer.segment, customer.problem]);
      if (customer.start && customer.start !== start) {
        Object.assign(customer, {areas: [], pairs: [], selected: [], sent: [], messages: []});
        for (const field of ['industry', 'outcome', 'moreProblems', 'profileSource', 'specSource', 'spec', 'notes',
          'priceMin', 'priceMax', 'weeksMin', 'weeksMax', 'providerOrderId']) delete customer[field];
      }
      customer.start = start;
      return advance('client-login');
    }
    case 'phone': {
      const phone = normalizedPhone(get('phone'));
      if (!phone) return invalid(form.elements.phone, 'Укажите 10 цифр или номер с +7.');
      customer.phone = '+' + phone;
      customer.confirmedPhone = '';
      customer.registration = false;
      return advance('client-code');
    }
    case 'code': {
      const phone = normalizedPhone(customer.phone || '');
      if (!phone) return advance('client-login');
      if (get('code') !== demoCode) return invalid(form.elements.code, 'Неверный код. Для демовхода введите 1234.');
      const users = load('podelu-demo-users', {});
      customer.confirmedPhone = phone;
      customer.registration = phone !== demoPhone && !Object.hasOwn(users, phone);
      customer.fullName = users[phone] || '';
      return advance(customer.registration ? 'client-name' : 'client-company');
    }
    case 'name': {
      if (!customer.confirmedPhone) return advance('client-login');
      const name = get('fullName');
      const users = load('podelu-demo-users', {});
      users[customer.confirmedPhone] = name;
      save('podelu-demo-users', users);
      customer.fullName = name;
      return advance('client-company');
    }
    case 'company':
      customer.website = get('website');
      customer.business = get('business');
      customer.analysisDone = false;
      return advance('client-done');
    case 'questions':
      customer.industry = get('industry');
      customer.areas = values.getAll('areas');
      customer.outcome = get('outcome');
      customer.moreProblems = get('moreProblems');
      prepareReview();
      return advance('client-review');
    case 'review': {
      const incomplete = reviewPairs().findIndex(pair => !pair.problem.trim() || !pair.solution.trim());
      if (incomplete >= 0) {
        activePair = incomplete;
        product.querySelector('[data-pair-panel]').innerHTML = renderReviewPair();
        const warning = product.querySelector('[data-review-error]');
        warning.textContent = `Заполните описание и решение для проблемы ${incomplete + 1}.`;
        warning.hidden = false;
        product.querySelector('[name="pairProblem"]').focus();
        return;
      }
      prepareSpecification();
      return advance('client-spec');
    }
    case 'chat': {
      if (!customer.specReady) return;
      const section = get('section');
      const title = specificationSections.find(([id]) => id === section)?.[1];
      if (!title) return;
      const message = get('message');
      const replace = get('mode') === 'replace';
      customer.spec[section] = replace ? message : [customer.spec[section], message].filter(Boolean).join('\n');
      product.querySelector(`[name="spec-${section}"]`).value = customer.spec[section];
      customer.messages.push({user: true, text: message}, {user: false, text: `Раздел «${title}» ${replace ? 'заменён' : 'дополнен'}.`});
      const log = product.querySelector('[data-chat-log]');
      log.innerHTML = renderChatMessages();
      log.scrollTop = log.scrollHeight;
      form.elements.message.value = '';
      form.elements.message.focus({preventScroll: true});
      saveCustomer();
      return;
    }
    case 'spec': {
      for (const [first, last] of [['priceMin', 'priceMax'], ['weeksMin', 'weeksMax']]) {
        if (get(first) && get(last) && Number(get(first)) > Number(get(last))) {
          return invalid(form.elements[last], 'Верхняя граница должна быть не меньше нижней.');
        }
      }
      return advance('client-match');
    }
    case 'match':
      customer.selected = values.getAll('recipients');
      return advance('client-exchange');
    case 'exchange': {
      const recipients = values.getAll('recipients');
      if (!recipients.length) {
        form.querySelector('[data-recipient-status]').textContent = 'Выберите хотя бы одного подрядчика.';
        return;
      }
      const delivered = publishProviderInvites(recipients, customer);
      if (!delivered.length) {
        form.querySelector('[data-recipient-status]').textContent = 'Выбранные подрядчики сейчас недоступны.';
        return;
      }
      customer.sent = [...new Set([...customer.sent, ...delivered])];
      customer.selected = [];
      saveCustomer();
      notificationsOpen = false;
      renderProduct();
      product.querySelector('[data-recipient-status]').setAttribute('tabindex', '-1');
      product.querySelector('[data-recipient-status]').focus();
      return;
    }
  }
}

initializeProvider();
go(fromHash(), {replace: true});
