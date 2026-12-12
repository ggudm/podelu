const providerScreens = {};
const providerGroups = [
  {title: 'Исполнитель · вход и профиль', ids: []},
  {title: 'Исполнитель · заказы', ids: []},
  {title: 'Исполнитель · сделки', ids: []},
];

function providerScreen(group, id, name, short, description, elements, links, render) {
  providerScreens[id] = {name, short, role: 'provider', path: 'исполнитель/' + id.slice(9), description, elements, links};
  providerGroups[group].ids.push(id);
  providerRenderers[id] = render;
}

const providerRenderers = {};
const providerCatalog = {
  services: ['Аудит и консалтинг', 'Разработка', 'Интеграция', 'Автоматизация', 'Аналитика данных', 'Поддержка'],
  solutions: ['CRM-система', 'Веб-приложение', 'BI-система', 'ИИ-ассистент', 'Документооборот'],
  technologies: ['Битрикс24', 'Python', 'TypeScript', 'PostgreSQL', 'Power BI', '1С'],
  industries: ['Торговля', 'Услуги', 'Производство', 'ИТ', 'Логистика'],
};
const legalTypes = ['Юридическое лицо', 'ИП', 'Самозанятый', 'Физлицо без специального статуса'];
const providerVerification = {
  none: 'Требуется верификация', pending: 'На проверке', revision: 'Нужны уточнения', approved: 'Допущен',
  unresolved: 'Допуск к оплачиваемым заказам пока не определён',
  rejected: 'Отклонён',
};
const providerDemoAccounts = {
  '79000000001': {identity: 'contour', name: 'Анна Соколова', company: 'ООО «Контур Процессов»', verification: 'approved'},
  '79000000002': {identity: 'metric', name: 'Алексей Орлов', company: 'ООО «Метричное»', verification: 'approved'},
  '79000000003': {identity: 'studio', name: 'Мария Котова', company: 'ООО «Слой Студия»', verification: 'approved'},
};
const providerMarketOrders = [
  {id: 'demo-crm', title: 'Единая очередь входящих заявок', industry: 'Услуги', service: 'Интеграция', solution: 'CRM-система',
    technology: 'Битрикс24', budget: 350000, weeks: 6, problem: 'Заявки теряются между почтой и мессенджерами.',
    summary: 'Настроить очередь в CRM, маршрутизацию и контроль сроков ответа.',
    spec: 'Подключить почту и мессенджер. Настроить назначение ответственного, уведомления и отчёт по времени обработки.',
    notes: 'Первый этап — пилот на одной команде.'},
  {id: 'demo-bi', title: 'Дашборд для ежедневной отчётности', industry: 'Торговля', service: 'Аналитика данных', solution: 'BI-система',
    technology: 'Power BI', budget: 520000, weeks: 8, problem: 'Руководители собирают показатели из трёх таблиц вручную.',
    summary: 'Свести источники данных и сделать автоматическую ежедневную сводку.',
    spec: 'Объединить три источника, согласовать формулы показателей и настроить расписание обновлений.'},
  {id: 'demo-portal', title: 'Личный кабинет поставщиков', industry: 'Логистика', service: 'Разработка', solution: 'Веб-приложение',
    technology: 'TypeScript', budget: 780000, weeks: 12, problem: 'Поставщики запрашивают статус документов по почте.',
    summary: 'Открыть поставщикам доступ к документам и статусам согласования.',
    spec: 'Спроектировать кабинет, роли, список документов и уведомления об изменении статуса.'},
];
const defaultProviderCase = {id: 'case-inbound', type: 'Коммерческий', title: 'Маршрутизация заявок в CRM', industry: 'Услуги',
  role: 'Интегратор', period: '2025', summary: 'Подключили почту и формы, настроили назначение ответственных.', status: 'Подтверждён'};
let providerState;
let providerPhone = '';
let providerOtpPhone = '';
let providerOrderId = 'demo-crm';
let editingProviderCase = '';
let providerNotificationTrigger;
let providerFilters = {};

function initializeProvider() {
  providerState = load('podelu-provider-v2', {accounts: {}, inbox: []});
  for (const [phone, demo] of Object.entries(providerDemoAccounts)) {
    providerState.accounts[phone] ??= {...demo, phone, profileComplete: true, catalog: {}, cases: [{...defaultProviderCase}],
      legal: {status: legalTypes[0]}, responses: {}, threads: {}, projects: {}, preferences: {}};
  }
  providerOrderId = providerState.orderId || providerOrderId;
  product.addEventListener('click', event => {
    if (!event.target.closest('[data-provider-skip]')) return;
    event.preventDefault();
    $('#provider-content')?.focus();
  });
}

function persistProvider() { save('podelu-provider-v2', providerState); }
function providerAccount() { return providerState.accounts[providerState.active] || null; }
function providerApproved() { return providerAccount()?.verification === 'approved'; }
function providerCandidateAvailable(identity) {
  return Object.values(providerState.accounts).some(account => account.identity === identity && account.verification === 'approved');
}
function providerMoney(value) { return value ? Number(value).toLocaleString('ru-RU') + ' ₽' : 'По договорённости'; }
function providerText(value) { return escapeHtml(value ?? ''); }
function providerNewId() { return globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2); }

function providerLandingExample() {
  return `<section class="provider-sample section" aria-labelledby="provider-sample-title">
    <div><h2 id="provider-sample-title">Так выглядит заказ</h2><p>Задача, ТЗ и ориентиры по условиям собраны в одном месте.</p></div>
    <article><span class="provider-example-mark">Пример заказа</span><h3>Единая очередь входящих заявок</h3>
      <p>Подключить почту и мессенджер к CRM, назначать ответственных и измерять время ответа.</p>
      <dl class="provider-facts"><div><dt>Бюджет</dt><dd>350 000 ₽</dd></div><div><dt>Желаемый срок</dt><dd>6 недель</dd></div></dl>
    </article></section>`;
}

function pField(name, label, value = '', options = {}) {
  const {type = 'text', required = false, placeholder = '', auto = 'off', min, maxLength = 160} = options;
  const common = `name="${name}" placeholder="${providerText(placeholder)}" ${required ? 'required' : ''} autocomplete="${auto}"`;
  const control = type === 'textarea'
    ? `<textarea ${common} maxlength="${maxLength}">${providerText(value)}</textarea>`
    : `<input type="${type}" ${common} value="${providerText(value)}" ${type === 'number' ? `min="${min ?? 1}" step="1"` : `maxlength="${maxLength}"`}>`;
  return `<label class="field"><span>${label}</span>${control}</label>`;
}

function pSelect(name, label, options, value = '', required = false) {
  return `<label class="field"><span>${label}</span><select name="${name}" aria-label="${providerText(label)}" ${required ? 'required' : ''}>
    <option value="">${required ? 'Выберите вариант' : 'Все варианты'}</option>
    ${options.map(option => `<option value="${providerText(option)}" ${option === value ? 'selected' : ''}>${providerText(option)}</option>`).join('')}
  </select></label>`;
}

function pChecks(name, label, options, values = []) {
  return `<fieldset class="provider-checks"><legend>${label}</legend><div>
    ${options.map(option => pCheck(name, option, option, values.includes(option))).join('')}</div></fieldset>`;
}

function pCheck(name, value, label, checked = false, required = false) {
  return `<label class="provider-check"><input type="checkbox" name="${name}" value="${providerText(value)}" ${checked ? 'checked' : ''} ${required ? 'required' : ''}><span>${providerText(label)}</span></label>`;
}

function pAction(label, action, value = '', style = 'secondary') {
  return `<button type="button" class="${style}" data-provider-action="${action}" data-value="${providerText(value)}">${label}</button>`;
}

function pStatus(text, kind = '') {
  return `<span class="provider-status ${kind ? 'provider-status-' + kind : ''}">${providerText(text)}</span>`;
}

const providerNav = [
  ['Заказы', 'provider-market', ['provider-market', 'provider-order', 'provider-response', 'provider-invites', 'provider-replies']],
  ['Мои проекты', 'provider-projects', ['provider-projects', 'provider-deal', 'provider-external', 'provider-offer', 'provider-work', 'provider-results']],
  ['Сообщения', 'provider-chat', ['provider-chat']],
  ['Профиль и портфолио', 'provider-portfolio', ['provider-portfolio', 'provider-case', 'provider-public']],
  ['Настройки', 'provider-settings', ['provider-settings', 'provider-verification']],
];

function providerHeader(workspace) {
  const account = providerAccount();
  const count = providerInvites().filter(order => order.status === 'Новое').length;
  return `<header class="product-header provider-header">
    <button class="product-brand" data-go="${workspace ? 'provider-market' : 'home-provider'}">${logo}<span class="app-label">Исполнитель</span></button>
    <a class="provider-skip" href="#provider-content" data-provider-skip>К содержанию</a>
    ${workspace ? `<nav class="provider-nav" aria-label="Кабинет исполнителя">${providerNav.map(([label, id, routes]) =>
      `<button data-go="${id}" ${routes.includes(current) ? 'aria-current="page"' : ''}>${label}</button>`).join('')}</nav>` : ''}
    <div class="provider-header-actions">
      <button class="icon-button provider-notify" data-provider-action="notifications" aria-label="Уведомления${count ? ' · ' + count : ''}" aria-controls="provider-panel" aria-expanded="false">${icon('bell')}${count ? '<i></i>' : ''}</button>
      ${workspace ? `<button class="icon-button" data-provider-action="account" aria-label="${account ? 'Меню аккаунта' : 'Меню гостя'}" aria-controls="provider-panel" aria-expanded="false">${icon('user')}</button>` : ''}
    </div><div class="provider-header-panel" id="provider-panel" hidden></div>
  </header>`;
}

function pPage(title, subtitle, body, {auth = false, back = '', action = ''} = {}) {
  return `${providerHeader(!auth)}<div class="provider-page ${auth ? 'provider-auth' : ''}" id="provider-content" tabindex="-1">
    ${back ? `<div class="provider-back">${goButton('Назад', back, 'link-button', 'arrowLeft')}</div>` : ''}
    <header class="provider-page-title"><div><h1 tabindex="-1">${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}</div>${action}</header>
    ${body}</div>`;
}

function pForm(kind, body, label, extra = '') {
  return `<form class="provider-surface provider-form" data-provider-form="${kind}">
    ${body}<p class="provider-error" role="alert" hidden></p>
    ${label ? `<div class="provider-actions">${submit(label)}${extra}</div>` : ''}</form>`;
}

function renderProviderLogin() {
  const steps = [
    ['phone', 'Вход по телефону', 'Введите номер для входа или регистрации.',
      pField('phone', 'Номер телефона', providerPhone, {type: 'tel', auto: 'tel', required: true, placeholder: '+7 900 000-00-01'})
      + '<p class="provider-tip">Деморежим. Номера +7 900 000-00-01, -02 и -03 уже зарегистрированы. Другой тестовый номер откроет регистрацию.</p>', 'Получить код'],
    ['code', 'Подтвердите телефон', 'Код подтверждает доступ к номеру ' + providerText(providerPhone) + '.',
      pField('code', 'Код подтверждения', '', {auto: 'one-time-code', required: true, maxLength: 4})
      + '<p class="provider-tip">Демокод <strong>1234</strong>. SMS не отправляется.</p>', 'Подтвердить'],
    ['register', 'Регистрация исполнителя', 'Укажите имя представителя или специалиста.',
      pField('name', 'ФИО', '', {auto: 'name', required: true})
      + pField('email', 'Почта · необязательно', '', {type: 'email', auto: 'email'})
      + pCheck('consent', 'yes', 'Согласен на обработку персональных данных в рамках демосценария', false, true), 'Продолжить'],
  ];
  const route = {'provider-code': 'code', 'provider-register': 'register'};
  const [step, title, description, body, label] = steps.find(item => item[0] === (route[current] || 'phone'));
  return pPage(title, description, pForm(step, body, label, step === 'code' ? goButton('Изменить номер', 'provider-login', 'link-button', '') : ''), {auth: true, back: step === 'phone' ? 'home-provider' : 'provider-login'});
}

function renderProviderProfile() {
  const p = providerAccount() || {};
  return pPage('Профессиональный профиль', 'Укажите, какие задачи берёте в работу. Заполнить портфолио можно в кабинете.',
    pForm('profile', `<div class="field-row">${pField('company', 'Имя или название', p.company || p.name, {required: true})}
      ${pSelect('format', 'Организационный формат', ['Индивидуальный специалист', 'Команда специалистов', 'ИТ-компания или студия'], p.format, true)}</div>
      ${pField('about', 'О вашей работе', p.about, {type: 'textarea', maxLength: 1200, required: true})}
      <div class="provider-catalog">${Object.entries({services: 'Услуги', solutions: 'Типы решений', technologies: 'Технологии', industries: 'Отрасли'})
        .map(([key, label]) => pChecks(key, label, providerCatalog[key], p.catalog?.[key])).join('')}</div>
      ${pField('suggestion', 'Предложить значение для справочника · необязательно', p.suggestion)}
      <div class="field-row">${pField('region', 'Город или регион', p.region, {required: true})}
        ${pSelect('workMode', 'Режим работы', ['Удалённо', 'Очно', 'Оба варианта'], p.workMode, true)}</div>
      <div class="field-row">${pField('teamSize', 'Размер команды · если применимо', p.teamSize, {type: 'number'})}
        ${pField('website', 'Сайт · необязательно', p.website, {type: 'url', auto: 'url'})}</div>`, 'Сохранить профиль'), {back: p.profileComplete ? 'provider-portfolio' : 'provider-login'});
}

function renderProviderSettings() {
  const p = providerAccount();
  return pPage('Настройки', 'Личные данные, допуск к заказам и уведомления.', `
    <div class="provider-columns"><section class="provider-surface"><h2>Допуск к заказам</h2>
      ${pStatus(providerVerification[p?.verification || 'none'], p?.verification === 'approved' ? 'good' : '')}
      <p>Менеджер проверяет сведения о специалисте или компании.</p>
      ${goButton('Открыть юридическую анкету', 'provider-verification', 'secondary', '')}</section>
      ${pForm('settings', `<h2>Личные данные</h2>${pField('name', 'ФИО', p?.name, {required: true, auto: 'name'})}
      ${pField('email', 'Почта', p?.email, {type: 'email', auto: 'email'})}
      <h2>Уведомления и конфиденциальность</h2>
      ${pCheck('mail', 'yes', 'Уведомлять по почте', p?.preferences?.mail)}
      ${pCheck('hideRegion', 'yes', 'Скрыть регион в публичном профиле', p?.preferences?.hideRegion)}`, 'Сохранить')}
    </div>`);
}

function providerLegalFields(status, legal) {
  if (status === legalTypes[3]) return '<p class="provider-tip">Условия допуска физлиц к оплачиваемым заказам ещё определяются. Вы можете изучать открытую биржу.</p>';
  if (!status) return '<p class="provider-tip">Выберите юридический статус, чтобы открыть соответствующую анкету.</p>';
  const entity = status === legalTypes[0];
  const entrepreneur = status === legalTypes[1];
  return `<div class="field-row">${pField('inn', 'ИНН', legal.inn, {required: true, maxLength: 12})}
    ${pField('legalName', entity ? 'Юридическое наименование' : 'ФИО', legal.legalName, {required: true})}</div>
    ${entity || entrepreneur ? pField('registrationId', entity ? 'ОГРН' : 'ОГРНИП', legal.registrationId, {required: true, maxLength: 15}) : pCheck('selfStatus', 'yes', 'Подтверждаю действующий статус самозанятого', legal.selfStatus, true)}
    ${entity ? `<div class="field-row">${pField('representative', 'ФИО представителя', legal.representative, {required: true})}
      ${pField('position', 'Должность', legal.position, {required: true})}</div>` : ''}
    ${pAction('Подставить пример по ИНН', 'fill-inn')}`;
}

function renderProviderVerification() {
  const p = providerAccount();
  const legal = p?.legal || {};
  const status = p?.verification || 'none';
  return pPage('Юридические данные', 'Эти сведения предназначены для проверки менеджером.', `<div class="provider-columns">
    ${pForm('verification', `${pSelect('status', 'Юридический статус', legalTypes, legal.status, true)}
      <div class="provider-form" data-provider-legal-fields>${providerLegalFields(legal.status, legal)}</div>
      ${pField('comment', 'Комментарий менеджеру · необязательно', legal.comment, {type: 'textarea', maxLength: 1300})}`, 'Отправить на проверку')}
    <aside class="provider-surface"><h2>Статус проверки</h2>${pStatus(providerVerification[status], status === 'approved' ? 'good' : '')}
      <p>${status === 'revision' ? 'Менеджер просит уточнить реквизиты или полномочия представителя. Обновите анкету и отправьте её повторно.' : 'Подтверждение профиля открывает возможность откликаться и получать персональные приглашения.'}</p>
      ${status === 'rejected' ? '<p>Причина отказа в демо: представленных сведений недостаточно для подтверждения права работать от имени организации. Дополните сведения и отправьте анкету повторно.</p>' : ''}
      ${status === 'pending' ? `<h3>Действия менеджера в демо</h3><div class="provider-actions">
        ${pAction('Запросить уточнения', 'verification-status', 'revision')}
        ${pAction('Отклонить анкету', 'verification-status', 'rejected')}
        ${pAction('Подтвердить допуск', 'verification-status', 'approved', 'primary')}</div>` : ''}
    </aside></div>`, {back: 'provider-settings'});
}

function publishProviderInvites(recipients, application) {
  application.providerOrderId ??= 'invite-' + providerNewId();
  const id = application.providerOrderId;
  const spec = application.spec || {};
  const order = {
    id, title: (application.problem || 'Новый проект').split(/[\n.!?]/)[0].slice(0, 100),
    industry: application.profileIndustry || application.industry || 'Уточняется',
    problem: application.problem || 'Задача будет уточнена в переписке.',
    company: application.profileBusiness || '',
    summary: spec.scope || 'Обсудить решение и план реализации.',
    spec: Object.values(spec).filter(Boolean).join('\n\n'),
    notes: application.notes || '',
    budget: Number(application.priceMax || application.priceMin || 0),
    budgetMin: Number(application.priceMin || 0),
    weeks: Number(application.weeksMax || application.weeksMin || 0),
    weeksMin: Number(application.weeksMin || 0),
    visibility: 'Персональное предложение',
  };
  for (const recipient of recipients) {
    if (providerCandidateAvailable(recipient) && !providerState.inbox.some(invite => invite.recipient === recipient && invite.id === id)) {
      providerState.inbox.push({...order, recipient, status: 'Новое'});
    }
  }
  persistProvider();
  return providerState.inbox.filter(invite => invite.id === id && recipients.includes(invite.recipient))
    .map(invite => invite.recipient);
}

function providerInvites() {
  const identity = providerAccount()?.identity;
  return identity ? providerState.inbox.filter(item => item.recipient === identity) : [];
}

function providerOrder(id = providerOrderId) {
  return providerInvites().find(order => order.id === id)
    || providerMarketOrders.find(order => order.id === id);
}

function providerMissingOrder(title) {
  return pPage(title, '', pEmpty('Заказ недоступен', 'Выберите доступный заказ или персональное предложение.',
    goButton('К бирже', 'provider-market')));
}

function pFacts(order) {
  const budget = order.budgetMin && order.budgetMin < order.budget
    ? Number(order.budgetMin).toLocaleString('ru-RU') + '–' + providerMoney(order.budget) : providerMoney(order.budget);
  const weeks = order.weeks ? (order.weeksMin && order.weeksMin < order.weeks ? order.weeksMin + '–' : '') + order.weeks + ' нед.' : 'По договорённости';
  return `<dl class="provider-facts"><div><dt>Бюджет</dt><dd>${budget}</dd></div><div><dt>Срок</dt><dd>${weeks}</dd></div></dl>`;
}

function providerOrderTabs() {
  return `<nav class="provider-tabs" aria-label="Разделы заказов">${[
    ['Биржа заказов', 'provider-market'], ['Предложения сотрудничества', 'provider-invites'], ['Мои отклики', 'provider-replies'],
  ].map(([label, id]) => `<button data-go="${id}" ${current === id ? 'aria-current="page"' : ''}>${label}</button>`).join('')}</nav>`;
}

function pEmpty(heading, copy, action = '') {
  return `<section class="provider-surface provider-empty"><h2>${heading}</h2><p>${copy}</p>${action}</section>`;
}

function providerAccessNotice(text = 'Открытые заказы можно изучать сейчас. После проверки откроются отклики и персональные предложения.') {
  const account = providerAccount();
  return `<div class="provider-notice"><div>${pStatus(providerVerification[account?.verification || 'none'])}<p>${text}</p></div>
    ${goButton(account ? 'К верификации' : 'Войти', account ? 'provider-verification' : 'provider-login', 'secondary', '')}</div>`;
}

function providerOrderRow(order, action, status = '') {
  return `<article class="provider-order-row"><div>
    <p class="provider-order-meta">${[order.industry, order.solution, order.technology].filter(Boolean).map(providerText).join(' / ')}</p>
    <h2>${providerText(order.title)}</h2><p>${providerText(order.summary)}</p></div>
    ${pFacts(order)}<div class="provider-row-action">${status ? pStatus(status) : ''}${action}</div></article>`;
}

function renderProviderMarket() {
  const f = providerFilters;
  const orders = providerMarketOrders.filter(order =>
    (!f.query || [order.title, order.problem, order.technology].join(' ').toLowerCase().includes(f.query.toLowerCase()))
    && ['industry', 'service', 'solution', 'technology'].every(key => !f[key] || f[key] === order[key])
    && (!f.maxBudget || order.budget <= Number(f.maxBudget))
    && (!f.maxWeeks || order.weeks <= Number(f.maxWeeks)));
  return pPage('Заказы', 'Изучайте задачи бизнеса, оценивайте ТЗ и выбирайте проекты для отклика.', `
    ${providerOrderTabs()}${providerApproved() ? '' : providerAccessNotice()}
    ${pForm('filter', `<div class="provider-filter-top">${pField('query', 'Поиск по заказам', f.query, {type: 'search', placeholder: 'Название, технология или задача'})}
      <div class="provider-actions">${submit('Найти', 'right')}${pAction('Сбросить', 'clear-filters', '', 'link-button')}</div></div>
    <details class="provider-filters" ${Object.keys(f).length > 0 ? 'open' : ''}><summary>Фильтры</summary><div>
      ${pSelect('industry', 'Отрасль', providerCatalog.industries, f.industry)}${pSelect('service', 'Услуга', providerCatalog.services, f.service)}
      ${pSelect('solution', 'Тип решения', providerCatalog.solutions, f.solution)}${pSelect('technology', 'Технология', providerCatalog.technologies, f.technology)}
      ${pField('maxBudget', 'Бюджет до, ₽', f.maxBudget, {type: 'number'})}${pField('maxWeeks', 'Срок до, недель', f.maxWeeks, {type: 'number'})}
    </div></details>`)}
    ${orders.length ? `<div class="provider-order-list" aria-label="Результаты поиска">${orders.map(order =>
      providerOrderRow(order, pAction('Смотреть заказ', 'open-order', order.id))).join('')}</div>`
      : pEmpty('Заказы не найдены', 'Попробуйте изменить запрос или сбросить фильтры.', pAction('Сбросить фильтры', 'clear-filters'))}`);
}

function renderProviderOrder() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Карточка заказа');
  const invitation = Boolean(order.recipient);
  const entry = providerAccount()?.responses[order.id];
  const project = providerProject();
  const canReact = providerApproved() && order.status !== 'Отклонено';
  const orderActions = invitation ? `${pAction('Обсудить предложение', 'start-chat', order.id, 'primary')}
    ${goButton('Предложить свои условия', 'provider-response', 'secondary', '')}
    ${pAction('Отклонить предложение', 'decline-invite', order.id, 'link-button')}`
    : `${entry && entry.status !== 'Отозван' ? goButton('Мои отклики', 'provider-replies') : goButton('Откликнуться', 'provider-response')}
      ${pAction('Уточнить детали перед оценкой', 'start-chat', order.id)}`;
  return pPage(providerText(order.title), providerText(order.visibility || [order.industry, order.solution].join(' / ')), `
    <div class="provider-columns">
      <article class="provider-surface provider-document">
        <h2>Бизнес-задача</h2><p>${providerText(order.problem)}</p>
        ${order.company && providerApproved() ? `<h2>О компании</h2><p>${providerText(order.company)}</p>` : ''}
        <h2>Предлагаемое решение</h2><p>${providerText(order.summary)}</p>
        <h2>Утверждённое ТЗ</h2><p>${providerText(providerApproved() ? order.spec : order.summary)}</p>
        ${order.notes && providerApproved() ? `<h2>Примечания заказчика</h2><p>${providerText(order.notes)}</p>` : ''}
      </article>
      <aside class="provider-surface"><h2>Желаемые условия</h2>${pFacts(order)}
        <p>Стоимость и сроки уточняются в переговорах.</p>
        ${entry ? pStatus(entry.status) : ''}
        ${project ? pAction('Открыть проект', 'open-project', order.id, 'primary')
          : canReact ? `<div class="provider-actions">${orderActions}</div>` : order.status === 'Отклонено' ? pStatus(order.status) : providerAccessNotice('Верификация откроет полное ТЗ и возможность связаться с заказчиком.')}
      </aside>
    </div>`, {back: invitation ? 'provider-invites' : 'provider-market'});
}

function renderProviderResponse() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Отклик на заказ');
  const title = order.recipient ? 'Предложите свои условия' : 'Отклик на заказ';
  const p = providerAccount();
  const blocked = order.status === 'Отклонено' || providerProject();
  return pPage(title, providerText(order.title), blocked
    ? pEmpty('Отклик недоступен', 'Проверьте актуальный статус заказа.', goButton('К заказу', 'provider-order'))
    : providerApproved()
    ? pForm('response', `<div class="field-row">${pSelect('pricing', 'Тип стоимости', ['Фиксированная', 'Предварительная'], '', true)}
      ${pField('amount', 'Стоимость, ₽', '', {type: 'number', required: true})}</div>
      ${pField('weeks', 'Срок реализации, недель', '', {type: 'number', required: true})}
      ${pField('letter', 'Сопроводительное письмо · необязательно', '', {type: 'textarea', maxLength: 1600})}
      ${p.cases.length ? `<fieldset class="provider-checks"><legend>Кейсы · необязательно</legend><div>${p.cases.map(item => pCheck('cases', item.id, item.title)).join('')}</div></fieldset>` : ''}`,
    'Отправить предложение', pAction('Уточнить детали перед оценкой', 'start-chat', order.id, 'link-button'))
    : providerAccessNotice(), {back: 'provider-order'});
}

function providerInviteList() {
  const items = providerInvites();
  return pPage('Предложения сотрудничества', 'Здесь появляются приглашения от заказчиков.', `
    ${providerOrderTabs()}${providerApproved() ? '' : providerAccessNotice()}
    ${items.length && providerApproved() ? `<div class="provider-order-list">${items.map(order =>
      providerOrderRow(order, pAction('Открыть приглашение', 'open-order', order.id), order.status)).join('')}</div>`
      : pEmpty('Пока нет доступных предложений', 'Когда заказчик отправит приглашение этому исполнителю, оно появится здесь.', goButton('К бирже', 'provider-market', 'secondary', ''))}`);
}

function renderProviderReplies() {
  const replies = Object.values(providerAccount()?.responses || {}).filter(reply => providerOrder(reply.orderId));
  return pPage('Мои отклики', 'Следите за отправленными предложениями и переговорами.', `
    ${providerOrderTabs()}
    ${replies.length ? `<div class="provider-order-list">${replies.map(reply => {
      const order = providerOrder(reply.orderId);
      return providerOrderRow({...order, budget: reply.amount, budgetMin: 0, weeks: reply.weeks, weeksMin: 0},
        pAction('Открыть заказ', 'open-order', reply.orderId) + (['Отправлен', 'В обсуждении'].includes(reply.status)
          ? pAction('Отозвать', 'withdraw', reply.orderId, 'link-button') : ''), reply.status);
    }).join('')}</div>` : pEmpty('Откликов пока нет', 'Найдите подходящий проект на бирже.', goButton('К бирже', 'provider-market', 'secondary', ''))}`);
}

function providerStartThread(order) {
  if (!providerApproved()) return false;
  const account = providerAccount();
  account.threads[order.id] ??= {orderId: order.id, messages: [
    {author: 'Заказчик', text: 'Готовы обсудить ТЗ. Какие детали помогут точнее оценить проект?'},
  ]};
  if (order.recipient && order.status === 'Новое') order.status = 'В обсуждении';
  if (account.responses[order.id]?.status === 'Отправлен') account.responses[order.id].status = 'В обсуждении';
  persistProvider();
  return true;
}

function renderProviderChat() {
  const account = providerAccount();
  const order = providerOrder();
  const threads = Object.values(account?.threads || {}).filter(item => providerOrder(item.orderId));
  const thread = order && account?.threads[order.id];
  const canNegotiate = thread && providerApproved() && order.status !== 'Отклонено';
  return pPage('Сообщения', 'Переписка хранится рядом с заказом и его условиями.', threads.length ? `
    <div class="provider-chat-layout">
      <nav class="provider-surface provider-threads" aria-label="Переписки">${threads.map(item =>
        pAction(providerText(providerOrder(item.orderId).title), 'open-thread', item.orderId, item.orderId === order?.id ? 'primary' : 'secondary')).join('')}</nav>
      ${thread ? `<section class="provider-surface provider-conversation"><h2>${providerText(order.title)}</h2>
        <div class="provider-messages" role="log" aria-label="Сообщения по заказу">${thread.messages.map(message =>
          `<p><strong>${providerText(message.author)}</strong>${providerText(message.text)}</p>`).join('')}</div>
        ${canNegotiate ? pForm('message', pField('text', 'Сообщение', '', {type: 'textarea', required: true, maxLength: 2000}), 'Отправить')
          + `<div class="provider-actions">${goButton('Согласовать формат сделки', 'provider-deal', 'secondary', '')}</div>`
          : '<p>Переписка доступна для просмотра.</p>'}
      </section>` : pEmpty('Выберите переписку', 'Откройте заказ из списка, чтобы прочитать сообщения.')}</div>`
    : pEmpty('Переписок пока нет', 'Начните обсуждение из заказа или входящего предложения.', goButton('К заказам', 'provider-market', 'secondary', '')));
}

function providerReputationSummary(identity) {
  const account = Object.values(providerState.accounts).find(item => item.identity === identity);
  if (!account) return '';
  const reputation = providerReputation(account);
  return `<p class="small-text">${providerText(providerVerification[account.verification] || providerVerification.none)} / ${reputation.cases} подтвержд. кейс(ов)<br>Транзакционная репутация: ${providerText(reputation.level)}</p>`;
}

function providerReputation(account) {
  const cases = (account?.cases || []).filter(item => item.status === 'Подтверждён' && item.type === 'Коммерческий').length;
  const deals = Object.values(account?.projects || {}).filter(project => project.kind === 'safe' && project.status === 'Принят');
  const verified = deals.filter(project => project.metrics?.status === 'Проверено');
  return {cases, deals: deals.length, verified: verified.length, level: !deals.length
    ? 'Нет истории безопасных сделок' : 'История формируется'};
}

function providerVerifiedCase(project) {
  const {terms, metrics} = project;
  const rows = [
    [terms.metric, terms.unit, terms.baseline, metrics.measured],
    ...(terms.metric2 ? [[terms.metric2, terms.unit2, terms.baseline2, metrics.measured2]] : []),
  ];
  return `<article class="provider-surface">
    <h3>Подтверждённый результат безопасной сделки</h3>
    <dl class="provider-facts">${rows.map(([name, unit, baseline, total]) => `<div>
      <dt>${providerText(name)}</dt><dd>${providerText(baseline === '' || baseline == null
        ? 'Итог: ' + total + ' ' + unit : baseline + ' → ' + total + ' ' + unit)}</dd></div>`).join('')}</dl>
  </article>`;
}

function renderProviderPortfolio(publicMode = false) {
  const account = providerAccount();
  const cases = account?.cases || [];
  const reputation = providerReputation(account);
  const contents = cases.filter(item => !publicMode || item.status === 'Подтверждён');
  const verifiedProjects = Object.values(account?.projects || {}).filter(project =>
    project.kind === 'safe' && project.status === 'Принят' && project.metrics?.status === 'Проверено'
    && (!publicMode || project.publishMetrics));
  return pPage(publicMode ? 'Публичный профиль' : 'Профиль и портфолио', publicMode ? 'Предпросмотр глазами заказчика.' : 'Опыт, услуги и статус допуска к заказам.', `
    <div class="provider-columns">
      <section class="provider-surface"><h2>${providerText(account?.company || account?.name || 'Профиль исполнителя')}</h2>
        ${pStatus(providerVerification[account?.verification || 'none'], account?.verification === 'approved' ? 'good' : '')}
        ${account?.about ? `<p>${providerText(account.about)}</p>` : ''}
        ${account?.region && !(publicMode && account.preferences?.hideRegion) ? `<p>${providerText(account.region)}</p>` : ''}
        ${Object.entries({services: 'Услуги', solutions: 'Решения', technologies: 'Технологии', industries: 'Отрасли'})
          .filter(([key]) => account?.catalog[key]?.length).map(([key, label]) =>
            `<h3>${label}</h3><p>${account.catalog[key].map(providerText).join(', ')}</p>`).join('')}
        ${publicMode ? '' : `<div class="provider-actions">${goButton('Редактировать профиль', 'provider-profile', 'secondary', '')}
          ${goButton('Публичный профиль', 'provider-public', 'secondary', '')}</div>`}
      </section>
      <aside class="provider-surface"><h2>Репутация</h2>
        <h3>Коммерческий опыт</h3><p>Подтверждённых кейсов: <strong>${reputation.cases}</strong>.</p>
        <h3>Транзакционная репутация</h3>${pStatus(reputation.level)}
        <p>Принято безопасных сделок: ${reputation.deals}. С проверенными метриками: ${reputation.verified}.</p>
      </aside>
    </div>
    <section class="provider-case-list"><h2>Кейсы</h2>${contents.length ? contents.map(item => `<article class="provider-surface">
      <div class="provider-title-line"><h3>${providerText(item.nda ? item.industry + ' · кейс под NDA' : item.title)}</h3>${pStatus(item.status, item.status === 'Подтверждён' ? 'good' : '')}</div>
      <p><strong>${providerText(item.type)}</strong> / ${providerText([item.industry, item.role, item.period].filter(Boolean).join(' / '))}</p>
      <p>${providerText(item.summary)}</p>
      ${!publicMode ? pAction('Редактировать кейс', 'edit-case', item.id) : ''}</article>`).join('')
      : pEmpty('Кейсов пока нет', publicMode ? 'Опубликованные кейсы появятся здесь.' : 'Добавьте работу и опишите свой вклад.')}</section>
    ${verifiedProjects.length ? `<section class="provider-case-list"><h2>Кейсы безопасных сделок</h2>${verifiedProjects.map(providerVerifiedCase).join('')}</section>` : ''}`,
    {back: publicMode ? 'provider-portfolio' : '', action: publicMode ? '' : pAction('Добавить кейс', 'edit-case', '', 'primary')});
}

function renderProviderCase() {
  const item = providerAccount()?.cases.find(entry => entry.id === editingProviderCase) || {};
  return pPage(item.id ? 'Редактировать кейс' : 'Добавить кейс', 'Опишите проект и конкретный вклад вашей команды.', pForm('case', `
    ${pSelect('type', 'Тип кейса', ['Коммерческий', 'Некоммерческий'], item.type, true)}
    ${pField('title', 'Название проекта', item.title, {required: true})}
    <div class="field-row">${pSelect('industry', 'Отрасль', providerCatalog.industries, item.industry, true)}
      ${pField('role', 'Ваша роль и вклад', item.role, {required: true})}</div>
    <div class="field-row">${pField('period', 'Период реализации', item.period, {required: true})}
      ${pField('entity', 'Через какое юрлицо выполнялись работы', item.entity)}</div>
    ${pField('entityRelation', 'ИНН и связь с другим юрлицом · если применимо', item.entityRelation)}
    ${pField('summary', 'Задача, решение и результат для публичного профиля', item.summary, {type: 'textarea', required: true, maxLength: 1800})}
    ${pCheck('nda', 'yes', 'Обезличить кейс под NDA', item.nda)}
    <details class="provider-filters"><summary>Подтверждения для менеджера</summary>
      <p class="provider-tip">Укажите названия демодокументов. Они видны только на экране проверки.</p>
      ${pField('contract', 'Договор или заказ', item.contract)}
      ${pField('evidence', 'Акт, чек или подтверждение выполнения', item.evidence)}
    </details>
    ${item.status === 'На проверке' ? pAction('Подтвердить кейс в демо', 'approve-case', item.id) : ''}`,
    'Сохранить черновик', '<button class="secondary" type="submit" value="review">Отправить на проверку</button>'), {back: 'provider-portfolio'});
}

function providerProject() { return providerAccount()?.projects[providerOrderId]; }

function renderProviderProjects() {
  const projects = Object.values(providerAccount()?.projects || {}).filter(project => providerOrder(project.orderId));
  return pPage('Мои проекты', 'Согласованные условия, этапы работы и результаты приёмки.', projects.length
    ? `<div class="provider-order-list">${projects.map(project => providerOrderRow(providerOrder(project.orderId),
      pAction('Открыть проект', 'open-project', project.orderId), project.status)).join('')}</div>`
    : pEmpty('Проектов пока нет', 'Проект появится, когда стороны согласуют условия.', goButton('К заказам', 'provider-market', 'secondary', '')));
}

function renderProviderDeal() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Формат сделки');
  if (!providerDealAllowed()) return pPage('Формат сделки', '', pEmpty('Согласование недоступно', 'Откройте действующий заказ с доступной перепиской.', goButton('К заказам', 'provider-market')));
  if (providerProject()) return pPage('Формат сделки', providerText(order.title), pEmpty('У заказа уже есть проект', 'Продолжите работу в карточке проекта.',
    pAction('Открыть проект', 'open-project', order.id, 'primary')), {back: 'provider-chat'});
  return pPage('Согласуйте формат сделки', providerText(order.title), `<div class="provider-columns">
    <section class="provider-surface"><h2>Внешняя сделка</h2><p>Зафиксируйте договорённость. Договор, расчёты и приёмку стороны проводят самостоятельно.</p>
      ${goButton('Зафиксировать договорённость', 'provider-external', 'secondary', '')}</section>
    <section class="provider-surface"><h2>Безопасная сделка</h2><p>Согласуйте оффер, этапы и критерии. Куратор помогает с изменениями и приёмкой.</p>
      ${goButton('Подготовить оффер', 'provider-offer')}</section>
    </div>`, {back: 'provider-chat'});
}

function providerDealAllowed() {
  const order = providerOrder();
  return providerApproved() && order && order.status !== 'Отклонено' && Boolean(providerAccount().threads[order.id]);
}

function pDealFields(order, counterpart, existing = {}) {
  return `${pField('version', 'Версия ТЗ', existing.version || 'v1', {required: true})}
  <div class="field-row">${pField('amount', 'Стоимость, ₽', existing.amount || counterpart?.amount || order.budget, {type: 'number', required: true})}
  ${pField('weeks', 'Срок, недель', existing.weeks || counterpart?.weeks || order.weeks, {type: 'number', required: true})}</div>
  ${pField('scope', 'Объём работ и ожидаемый результат', existing.scope || order.summary, {type: 'textarea', required: true, maxLength: 2800})}`;
}

function renderProviderExternal() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Внешняя сделка');
  const project = providerProject();
  if (project && project.kind !== 'external') return pPage('Внешняя сделка', '', pEmpty(
    'Выбрана безопасная сделка', 'Продолжите согласование в проекте.',
    pAction('Открыть проект', 'open-project', order.id)));
  return pPage('Внешняя сделка', providerText(order.title), !providerDealAllowed() ? providerAccessNotice()
    : project ? `<section class="provider-surface provider-document"><h2>Договорённость сторон</h2>
      ${pStatus(project.status)}<p>ТЗ ${providerText(project.terms.version)} / ${providerMoney(project.terms.amount)} / ${providerText(project.terms.weeks)} нед.</p>
      <p>${providerText(project.terms.scope)}</p><div class="provider-actions">
      ${project.status === 'Согласовано' ? pAction('Отметить завершённым', 'external-complete', order.id, 'primary') : ''}
      ${project.status === 'Завершён' ? (project.caseId ? goButton('К портфолио', 'provider-portfolio', 'secondary', '')
        : pAction('Добавить коммерческий кейс', 'external-case', order.id, 'primary')) : ''}</div></section>`
    : pForm('external', pDealFields(order, providerAccount().responses[order.id])
      + pCheck('agreement', 'yes', 'В демо обе стороны подтвердили условия', false, true), 'Сохранить договорённость'),
    {back: project ? 'provider-projects' : 'provider-deal'});
}

function renderProviderOffer() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Оффер безопасной сделки');
  const project = providerProject();
  if (project?.kind === 'external') return pPage('Оффер безопасной сделки', '', pEmpty(
    'Выбрана внешняя сделка', 'Договорённость сохранена в проекте.',
    pAction('Открыть проект', 'open-project', order.id)));
  const revision = project?.offers?.at(-1);
  const locked = project && !['Оффер отправлен', 'Требуются изменения'].includes(project.status);
  const title = 'Оффер безопасной сделки';
  if (!providerDealAllowed()) return pPage(title, '', providerAccessNotice());
  return pPage(title, providerText(order.title), locked ? pEmpty('Условия уже согласованы', 'Откройте рабочую область безопасной сделки.',
    goButton('К этапам проекта', 'provider-work')) : `<div class="provider-columns">
    ${pForm('offer', pDealFields(order, providerAccount().responses[order.id], revision?.terms)
      + pField('acceptance', 'Критерии приёмки', revision?.terms.acceptance, {type: 'textarea', required: true})
      + pSelect('payment', 'Условия расчёта', ['По приёмке', 'По этапам'], revision?.terms.payment, true)
      + pField('metric', 'Показатель эффективности', revision?.terms.metric, {required: true, placeholder: 'Среднее время обработки заявки'})
      + `<div class="field-row">${pField('unit', 'Единица измерения', revision?.terms.unit, {required: true, placeholder: 'мин'})}
        ${pField('baseline', 'Исходное значение · если известно', revision?.terms.baseline, {type: 'number', min: 0})}</div>`
      + pField('source', 'Источник и период исходного замера', revision?.terms.source, {required: true, placeholder: 'Выгрузка из CRM за 30 дней'})
      + `<details class="provider-filters" ${revision?.terms.metric2 ? 'open' : ''}><summary>Второй показатель · необязательно</summary>
        ${pField('metric2', 'Название второго показателя', revision?.terms.metric2)}
        ${pField('unit2', 'Единица измерения второго показателя', revision?.terms.unit2)}
        ${pField('baseline2', 'Исходное значение второго показателя', revision?.terms.baseline2, {type: 'number', min: 0})}
        ${pField('source2', 'Источник и период второго замера', revision?.terms.source2)}
      </details>`,
      revision ? 'Отправить новую версию' : 'Отправить оффер')}
    <aside class="provider-surface"><h2>Согласование</h2>${project ? pStatus(project.status) : '<p>После отправки вторая сторона сможет подтвердить условия или предложить изменения.</p>'}
      ${project ? `<ol class="provider-events">${project.offers.map(offer => `<li>Версия ${offer.revision} · ${providerText(offer.status)}</li>`).join('')}</ol>` : ''}
      ${project?.status === 'Оффер отправлен' ? `<h3>Действия заказчика в демо</h3><div class="provider-actions">
        ${pAction('Запросить изменения', 'offer-revise', order.id)}
        ${pAction('Подтвердить оффер', 'offer-accept', order.id, 'primary')}</div>` : ''}
    </aside></div>`, {back: 'provider-deal'});
}

function renderProviderWork() {
  const order = providerOrder();
  if (!order) return providerMissingOrder('Безопасная сделка');
  const project = providerProject();
  if (!project || project.kind !== 'safe' || !project.terms) return pPage('Безопасная сделка', '', pEmpty('Оффер ещё не согласован', 'После подтверждения условий откроются этапы проекта.', goButton('К офферу', 'provider-offer')));
  const next = {
    'Ожидает резервирования': ['Отметить резервирование в демо', 'reserve'],
    'В работе': ['Передать результат на приёмку', 'deliver'],
    'На приёмке': ['Принять результат в демо', 'accept-work'],
    'Нужна доработка': ['Повторно передать результат', 'deliver'],
    'Принят': ['Отметить расчёт в демо', 'settle'],
  }[project.status];
  return pPage('Безопасная сделка', providerText(order.title), `<div class="provider-columns">
    <section class="provider-surface provider-document"><h2>Условия и этапы</h2>
      ${pStatus(project.status, project.status === 'Принят' ? 'good' : '')}
      <dl class="provider-facts"><div><dt>Срок</dt><dd>${providerText(project.terms.weeks)} нед.</dd></div><div><dt>Сумма в демо</dt><dd>${providerMoney(project.terms.amount)}</dd></div></dl>
      <h3>Критерии приёмки</h3><p>${providerText(project.terms.acceptance)}</p>
      <ol class="provider-events">${project.events.map(event => `<li>${providerText(event)}</li>`).join('')}</ol>
      <div class="provider-actions">${next && !project.settled ? pAction(next[0], next[1], order.id, 'primary') : ''}
        ${project.status === 'Ожидает резервирования' ? pAction('Пересогласовать условия', 'reopen-offer', order.id) : ''}
        ${project.status === 'На приёмке' ? pAction('Запросить доработку', 'rework', order.id) : ''}
        ${project.status === 'Принят' ? goButton('К оценке результата', 'provider-results', 'secondary', '') : ''}</div>
    </section>
    <aside class="provider-surface"><h2>Куратор</h2><p>Елена, куратор демопроекта. Помогает согласовать изменения и проверить критерии приёмки.</p>
      ${goButton('К переписке по проекту', 'provider-chat', 'secondary', '')}
      <h2>Расчёт</h2><p>${project.settled ? 'Расчёт зафиксирован в демо.' : 'Расчёт фиксируется после приёмки. Замер эффекта проводится отдельным шагом.'}</p></aside>
    </div>`, {back: 'provider-projects'});
}

function renderProviderResults() {
  const project = providerProject();
  const order = providerOrder();
  if (!order) return providerMissingOrder('Оценка результата');
  if (project?.kind !== 'safe' || project.status !== 'Принят') return pPage('Оценка результата', '', pEmpty('Показатели доступны после приёмки', 'Откройте проект для просмотра его этапов.', goButton('К проекту', 'provider-work')));
  const metric = project.metrics || {};
  return pPage('Оценка эффективности', providerText(order.title), `<div class="provider-columns">
    ${metric.status === 'Проверено' ? providerVerifiedCase(project) : pForm('metrics', `<h2>${providerText(project.terms.metric)}</h2><dl class="provider-facts">
      <div><dt>Исходный замер</dt><dd>${project.terms.baseline === '' ? 'Требуется замер' : providerText(project.terms.baseline + ' ' + project.terms.unit)}</dd></div>
      <div><dt>Источник</dt><dd>${providerText(project.terms.source)}</dd></div></dl>
      ${pField('measured', 'Итоговый замер, ' + providerText(project.terms.unit), metric.measured, {type: 'number', min: 0, required: true})}
      ${project.terms.metric2 ? `<h2>${providerText(project.terms.metric2)}</h2><dl class="provider-facts">
        <div><dt>Исходный замер</dt><dd>${project.terms.baseline2 === '' ? 'Требуется замер' : providerText(project.terms.baseline2 + ' ' + project.terms.unit2)}</dd></div>
        <div><dt>Источник</dt><dd>${providerText(project.terms.source2)}</dd></div></dl>
        ${pField('measured2', 'Второй итоговый замер, ' + providerText(project.terms.unit2), metric.measured2, {type: 'number', min: 0, required: true})}` : ''}
      ${pField('evidence', 'Подтверждающий материал', metric.evidence, {required: true, placeholder: 'Например, отчёт за месяц после запуска'})}`, 'Отправить на проверку')}
    <aside class="provider-surface"><h2>Проверка данных</h2>
      ${pStatus(metric.status || 'Ожидает замера', metric.status === 'Проверено' ? 'good' : '')}
      <p>Куратор сверяет итоговый замер с исходным периодом и подтверждающим материалом.</p>
      ${metric.status === 'На проверке' ? pAction('Подтвердить замер в демо', 'confirm-metrics', order.id, 'primary') : ''}
      ${metric.status === 'Проверено' ? `<p>В портфолио появился кейс с замерами. Для публикации проверьте, что названия показателей и значения можно раскрывать.</p>
        ${pAction(project.publishMetrics ? 'Снять замеры с публикации' : 'Опубликовать замеры', 'publish-metrics', order.id)}
        ${goButton('Посмотреть репутацию', 'provider-public', 'secondary', '')}` : ''}
    </aside></div>`, {back: 'provider-work'});
}

function providerInput(input) {
  input.form.querySelector('.provider-error').hidden = true;
  if (input.form.dataset.providerForm === 'verification' && input.name === 'status') {
    const old = providerAccount()?.legal || {};
    const fields = input.form.querySelector('[data-provider-legal-fields]');
    fields.innerHTML = providerLegalFields(input.value, old.status === input.value ? old : {});
  }
}

function providerError(form, message) {
  const error = form.querySelector('.provider-error');
  error.textContent = message;
  error.hidden = false;
  error.tabIndex = -1;
  error.focus({preventScroll: true});
  error.scrollIntoView({block: 'nearest'});
}

function providerRerender(heading = true) {
  closeProviderPanel();
  renderProduct();
  if (heading) {
    product.scrollTo({top: 0, behavior: 'instant'});
    product.querySelector('h1')?.focus({preventScroll: true});
  }
}

function providerMove(route, id) {
  if (id) {
    providerOrderId = id;
    providerState.orderId = id;
    persistProvider();
  }
  if (current === route) providerRerender();
  else go(route, {focus: true});
}

function providerAuthentication(form, key, values) {
  if (key === 'phone') {
    const phone = normalizedPhone(values.phone);
    if (!phone) return providerError(form, 'Укажите 10 цифр или номер с +7.');
    providerPhone = '+' + phone;
    providerOtpPhone = '';
    return providerMove('provider-code');
  }
  if (key === 'code') {
    if (values.code !== '1234') return providerError(form, 'Код не совпал. Для демовхода введите 1234.');
    providerOtpPhone = normalizedPhone(providerPhone);
    if (!providerOtpPhone) return providerError(form, 'Введите номер телефона на предыдущем шаге.');
    if (providerState.accounts[providerOtpPhone]) {
      providerState.active = providerOtpPhone;
      providerOtpPhone = '';
      providerOrderId = providerState.orderId = providerMarketOrders[0].id;
      persistProvider();
      return providerMove(providerAccount().profileComplete ? 'provider-market' : 'provider-profile');
    }
    return providerMove('provider-register');
  }
  if (!providerOtpPhone || providerState.accounts[providerOtpPhone] || !values.name || !values.consent) {
    return providerError(form, 'Подтвердите телефон, укажите ФИО и отметьте согласие.');
  }
  providerState.active = providerOtpPhone;
  providerState.accounts[providerOtpPhone] = {name: values.name, email: values.email, phone: providerOtpPhone,
    verification: 'none', profileComplete: false, legal: {}, catalog: {}, cases: [], responses: {}, threads: {}, projects: {}, preferences: {}};
  providerOtpPhone = '';
  providerOrderId = providerState.orderId = providerMarketOrders[0].id;
  persistProvider();
  return providerMove('provider-profile');
}

function submitProvider(form, submitter) {
  const key = form.dataset.providerForm;
  const raw = new FormData(form);
  const values = Object.fromEntries([...raw].map(([name, value]) => [name, value.trim()]));
  const required = [...form.elements].find(input => input.required && !values[input.name]);
  if (required) return invalid(required, 'Заполните это поле.');
  if (['phone', 'code', 'register'].includes(key)) return providerAuthentication(form, key, values);
  if (key === 'filter') {
    providerFilters = Object.fromEntries(Object.entries(values).filter(([, value]) => value));
    return providerRerender();
  }
  const account = providerAccount();
  if (!account) return providerError(form, 'Войдите по телефону, чтобы сохранить данные.');
  const order = providerOrder();
  const project = providerProject();
  if (['response', 'message', 'external', 'offer', 'metrics'].includes(key) && !order) {
    return providerError(form, 'Заказ недоступен. Откройте его из списка.');
  }
  const refresh = route => { persistProvider(); return route ? providerMove(route) : providerRerender(); };
  switch (key) {
    case 'profile': {
      const catalog = Object.fromEntries(Object.keys(providerCatalog).map(name => [name, raw.getAll(name)]));
      if (Object.values(catalog).some(items => !items.length)) return providerError(form, 'Выберите хотя бы одно значение в каждом из четырёх справочников.');
      const first = !account.profileComplete;
      for (const name of ['company', 'format', 'about', 'suggestion', 'region', 'workMode', 'teamSize', 'website']) account[name] = values[name];
      Object.assign(account, {catalog, profileComplete: true});
      return refresh(first ? 'provider-market' : 'provider-portfolio');
    }
    case 'settings':
      Object.assign(account, {name: values.name, email: values.email, preferences: {mail: Boolean(values.mail), hideRegion: Boolean(values.hideRegion)}});
      persistProvider();
      form.querySelector('.provider-feedback')?.remove();
      form.querySelector('.provider-error').outerHTML = '<p class="provider-feedback" role="status">Настройки сохранены.</p><p class="provider-error" role="alert" hidden></p>';
      return;
    case 'verification':
      if (values.status !== legalTypes[3]) {
        const length = values.status === legalTypes[0] ? 10 : 12;
        if (!new RegExp('^\\d{' + length + '}$').test(values.inn)) return providerError(form, 'ИНН для этого статуса должен содержать ' + length + ' цифр.');
      }
      account.legal = values;
      account.verification = values.status === legalTypes[3] ? 'unresolved' : 'pending';
      return refresh();
    case 'response':
      if (!providerApproved() || order.status === 'Отклонено' || project) return providerError(form, 'Проверьте допуск и статус предложения.');
      if (account.responses[order.id] && account.responses[order.id].status !== 'Отозван') return providerError(form, 'У этого заказа уже есть активный отклик.');
      account.responses[order.id] = {...values, cases: raw.getAll('cases'), orderId: order.id, status: 'Отправлен'};
      if (order.recipient) order.status = 'Условия предложены';
      return refresh('provider-replies');
    case 'message':
      if (!providerDealAllowed()) return providerError(form, 'Сначала откройте доступную переписку по заказу.');
      account.threads[order.id].messages.push({author: 'Вы', text: values.text});
      persistProvider();
      providerRerender(false);
      product.querySelector('[name="text"]').focus({preventScroll: true});
      return;
    case 'case': {
      const requested = submitter?.value === 'review';
      if (requested && values.type === 'Коммерческий' && (!values.contract || !values.evidence)) {
        return providerError(form, 'Для коммерческого кейса укажите договор и подтверждение выполнения или оплаты.');
      }
      const existing = account.cases.find(item => item.id === editingProviderCase);
      const item = {...values, id: existing?.id || providerNewId(), nda: Boolean(values.nda), status: requested ? 'На проверке' : 'Черновик'};
      if (existing) Object.assign(existing, item);
      else account.cases.push(item);
      return refresh('provider-portfolio');
    }
    case 'external':
      if (!providerDealAllowed() || project) return providerError(form, 'У заказа уже есть проект или сделку пока нельзя создать.');
      account.projects[order.id] = {orderId: order.id, kind: 'external', terms: values, status: 'Согласовано'};
      if (account.responses[order.id]) account.responses[order.id].status = 'Перешёл в проект';
      if (order.recipient) order.status = 'Перешло в проект';
      return refresh();
    case 'offer':
      if (!providerDealAllowed() || (project && (project.kind !== 'safe' || project.terms))) return providerError(form, 'Изменения уже согласованной сделки вне демосценария.');
      if (values.metric2 && (!values.unit2 || !values.source2)) return providerError(form, 'Для второго показателя укажите единицу измерения и источник.');
      account.projects[order.id] ??= {orderId: order.id, kind: 'safe', offers: [], events: []};
      if (project?.offers.length && project.status === 'Оффер отправлен') project.offers.at(-1).status = 'Заменена новой версией';
      const target = account.projects[order.id];
      target.offers.push({revision: target.offers.length + 1, terms: values, status: 'Подтверждён исполнителем'});
      target.status = 'Оффер отправлен';
      return refresh();
    case 'metrics':
      if (project?.kind !== 'safe' || project.status !== 'Принят') return providerError(form, 'Сначала примите результат проекта.');
      if (project.metrics?.status === 'Проверено') return providerError(form, 'Замеры уже проверены.');
      project.metrics = {...values, status: 'На проверке'};
      return refresh();
  }
}

function closeProviderPanel(focus = false) {
  if (!providerNotificationTrigger) return false;
  const trigger = providerNotificationTrigger;
  providerNotificationTrigger = undefined;
  const panel = $('#provider-panel');
  if (panel) panel.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (focus) trigger.focus();
  return true;
}

function openProviderPanel(trigger, action) {
  const same = trigger === providerNotificationTrigger;
  closeProviderPanel();
  if (same) return;
  providerNotificationTrigger = trigger;
  trigger.setAttribute('aria-expanded', 'true');
  const panel = $('#provider-panel');
  const account = providerAccount();
  panel.hidden = false;
  if (action === 'account') {
    panel.innerHTML = account ? `<strong>${providerText(account.name)}</strong><p>${providerText(account.phone)}</p>
      ${goButton('Настройки', 'provider-settings', 'secondary', '')} ${pAction('Выйти', 'sign-out', '', 'link-button')}`
      : goButton('Войти по телефону', 'provider-login', 'secondary', '');
  } else {
    const invitations = providerApproved() ? providerInvites().filter(invite => invite.status === 'Новое') : [];
    panel.innerHTML = `<strong>Уведомления</strong>${invitations.length ? `<p>Новых предложений: ${invitations.length}</p>
      ${goButton('К предложениям', 'provider-invites', 'secondary', '')}` : '<p>Новых уведомлений пока нет.</p>'}`;
  }
  panel.querySelector('button')?.focus();
}

function demoInn(form) {
  const status = form.elements.status.value;
  const data = {
    inn: status === legalTypes[0] ? '7700000001' : '770000000001',
    legalName: status === legalTypes[0] ? 'ООО «Пример»' : 'Иванов Иван Иванович',
    registrationId: status === legalTypes[0] ? '1027700000001' : '325770000000001',
    representative: 'Иванов Иван Иванович', position: 'Директор',
  };
  for (const [key, value] of Object.entries(data)) if (form.elements[key]) form.elements[key].value ||= value;
  if (form.elements.selfStatus) form.elements.selfStatus.checked = true;
}

const providerWorkActions = {
  reserve: ['Ожидает резервирования', 'В работе', 'Резервирование отмечено. Работы начались.'],
  deliver: [['В работе', 'Нужна доработка'], 'На приёмке', 'Результат передан на приёмку.'],
  rework: ['На приёмке', 'Нужна доработка', 'Заказчик запросил доработку.'],
  'accept-work': ['На приёмке', 'Принят', 'Заказчик принял результат.'],
};

function changeProviderWork(action, project) {
  if (!project?.terms || project.kind !== 'safe') return false;
  const [allowed, next, event] = providerWorkActions[action];
  if (![allowed].flat().includes(project.status)) return false;
  project.status = next;
  project.events.push(event);
  return true;
}

function handleProviderAction(trigger) {
  const {providerAction: action, value} = trigger.dataset;
  const account = providerAccount();
  const order = providerOrder(value || providerOrderId);
  const project = order && account?.projects[order.id];
  const refresh = route => { persistProvider(); return route ? providerMove(route, order?.id) : providerRerender(); };
  if (action === 'notifications' || action === 'account') return openProviderPanel(trigger, action);
  if (action === 'fill-inn') return demoInn(trigger.closest('form'));
  if (action === 'clear-filters') {
    providerFilters = {};
    return providerRerender();
  }
  if (action === 'open-order' && order) return providerMove('provider-order', order.id);
  if (!account) return providerMove('provider-login');
  switch (action) {
    case 'sign-out':
      delete providerState.active;
      providerPhone = '';
      providerOtpPhone = '';
      return refresh('provider-login');
    case 'verification-status':
      if (account.verification !== 'pending' || !['revision', 'approved', 'rejected'].includes(value)) return;
      account.verification = value;
      return refresh();
    case 'open-thread':
      if (!order || !account.threads[order.id]) return;
      return providerMove('provider-chat', order.id);
    case 'start-chat':
      if (!order || order.status === 'Отклонено' || !providerStartThread(order)) return;
      return providerMove('provider-chat', order.id);
    case 'decline-invite':
      if (!order?.recipient || !providerApproved() || project) return;
      if (['Отправлен', 'В обсуждении'].includes(account.responses[order.id]?.status)) account.responses[order.id].status = 'Отозван';
      order.status = 'Отклонено';
      return refresh('provider-invites');
    case 'withdraw':
      if (!order || !['Отправлен', 'В обсуждении'].includes(account.responses[order.id]?.status)) return;
      account.responses[order.id].status = 'Отозван';
      if (order.recipient && order.status !== 'Отклонено') order.status = account.threads[order.id] ? 'В обсуждении' : 'Новое';
      return refresh();
    case 'edit-case':
      editingProviderCase = value;
      return providerMove('provider-case');
    case 'approve-case': {
      const item = account.cases.find(entry => entry.id === value);
      if (item?.status !== 'На проверке') return;
      item.status = 'Подтверждён';
      return refresh('provider-portfolio');
    }
    case 'open-project':
      if (!project) return;
      return providerMove(project.kind === 'external' ? 'provider-external' : project.terms ? 'provider-work' : 'provider-offer', order.id);
    case 'external-complete':
      if (project?.kind !== 'external' || project.status !== 'Согласовано') return;
      project.status = 'Завершён';
      return refresh();
    case 'external-case':
      if (project?.kind !== 'external' || project.status !== 'Завершён' || project.caseId) return;
      project.caseId = providerNewId();
      account.cases.push({id: project.caseId, type: 'Коммерческий', title: order.title, industry: order.industry,
        summary: project.terms.scope, status: 'Черновик'});
      editingProviderCase = project.caseId;
      return refresh('provider-case');
    case 'offer-revise':
      if (project?.status !== 'Оффер отправлен' || project.kind !== 'safe') return;
      project.status = 'Требуются изменения';
      project.offers.at(-1).status = 'Запрошены изменения заказчиком';
      return refresh();
    case 'reopen-offer':
      if (project?.kind !== 'safe' || project.status !== 'Ожидает резервирования') return;
      delete project.terms;
      project.status = 'Требуются изменения';
      project.events.push('Условия отправлены на повторное согласование до начала работ.');
      return refresh('provider-offer');
    case 'offer-accept':
      if (project?.status !== 'Оффер отправлен' || project.kind !== 'safe') return;
      project.terms = project.offers.at(-1).terms;
      project.offers.at(-1).status = 'Подтверждён обеими сторонами';
      project.status = 'Ожидает резервирования';
      project.events.push('Стороны подтвердили условия и исходные показатели.');
      if (account.responses[order.id]) account.responses[order.id].status = 'Перешёл в проект';
      if (order.recipient) order.status = 'Перешло в проект';
      return refresh('provider-work');
    case 'reserve':
    case 'deliver':
    case 'rework':
    case 'accept-work':
      if (changeProviderWork(action, project)) return refresh();
      return;
    case 'settle':
      if (project?.kind !== 'safe' || project.status !== 'Принят' || project.settled) return;
      project.settled = true;
      project.events.push('Расчёт зафиксирован в демо отдельным событием.');
      return refresh();
    case 'confirm-metrics':
      if (project?.metrics?.status !== 'На проверке') return;
      project.metrics.status = 'Проверено';
      return refresh();
    case 'publish-metrics':
      if (project?.kind !== 'safe' || project.metrics?.status !== 'Проверено') return;
      project.publishMetrics = !project.publishMetrics;
      return refresh();
  }
}

[
  [0, 'provider-login', 'Вход исполнителя по телефону', 'Вход по телефону', 'Получение кода по номеру телефона.', ['Телефон', 'Демоаккаунты'], [['К подтверждению', 'provider-code']], renderProviderLogin],
  [0, 'provider-code', 'Подтверждение телефона исполнителя', 'Подтверждение телефона', 'Код открывает кабинет или регистрацию для нового номера.', ['Демокод', 'Изменение номера'], [['Регистрация', 'provider-register'], ['Вход в кабинет', 'provider-market']], renderProviderLogin],
  [0, 'provider-register', 'Регистрация исполнителя', 'Регистрация', 'Профиль нового пользователя после проверки телефона.', ['ФИО', 'Согласие', 'Необязательная почта'], [['Базовый профиль', 'provider-profile']], renderProviderLogin],
  [0, 'provider-profile', 'Профессиональный профиль', 'Базовый профиль', 'Первичный профиль открывает кабинет до проверки.', ['Формат работы', 'Услуги, решения, технологии и отрасли'], [['К заказам', 'provider-market']], renderProviderProfile],
  [0, 'provider-settings', 'Настройки исполнителя', 'Настройки', 'Личные данные, уведомления, конфиденциальность и проверка.', ['Меню аккаунта', 'Настройки профиля'], [['Юридические данные', 'provider-verification']], renderProviderSettings],
  [0, 'provider-verification', 'Проверка исполнителя', 'Юридическая анкета', 'Менеджер проверяет данные и открывает доступ к откликам.', ['Юридический статус', 'Комментарии менеджеру', 'Статусы допуска'], [['К бирже', 'provider-market']], renderProviderVerification],
  [0, 'provider-portfolio', 'Профиль и портфолио', 'Портфолио', 'Компетенции, статус допуска и список работ.', ['Услуги и опыт', 'Кейсы', 'Репутация'], [['Добавить кейс', 'provider-case'], ['Публичный профиль', 'provider-public']], () => renderProviderPortfolio()],
  [0, 'provider-case', 'Карточка кейса исполнителя', 'Редактор кейса', 'Добавление кейса и отправка материалов на проверку.', ['Тип кейса', 'Роль и вклад', 'Приватные подтверждения'], [['К портфолио', 'provider-portfolio']], renderProviderCase],
  [0, 'provider-public', 'Публичный профиль исполнителя', 'Публичный профиль', 'Подтверждённый опыт и история безопасных сделок.', ['Верификация', 'Публичные кейсы', 'Транзакционная репутация'], [['К портфолио', 'provider-portfolio']], () => renderProviderPortfolio(true)],
  [1, 'provider-market', 'Биржа заказов', 'Биржа заказов', 'Поиск доступных проектов, выбор заказа и просмотр условий.', ['Поиск и фильтры', 'Лента заказов'], [['Смотреть заказ', 'provider-order'], ['Входящие предложения', 'provider-invites']], renderProviderMarket],
  [1, 'provider-order', 'Детали заказа исполнителя', 'Карточка заказа', 'Задача бизнеса, ТЗ и условия в доступном объёме.', ['Техническое задание', 'Бюджет и срок', 'Отклик и уточнение'], [['Откликнуться', 'provider-response'], ['К переговорам', 'provider-chat']], renderProviderOrder],
  [1, 'provider-response', 'Отклик исполнителя', 'Форма отклика', 'Исполнитель предлагает цену и срок либо уточняет задачу.', ['Тип стоимости', 'Кейсы', 'Сопроводительное письмо'], [['К откликам', 'provider-replies']], renderProviderResponse],
  [1, 'provider-invites', 'Предложения сотрудничества', 'Входящие предложения', 'Персональные приглашения от заказчиков.', ['Входящие предложения', 'Статусы'], [['Открыть приглашение', 'provider-order']], providerInviteList],
  [1, 'provider-replies', 'Мои отклики исполнителя', 'Мои отклики', 'Отправленные оценки, статусы и отзыв.', ['Предложения и статусы'], [['К заказу', 'provider-order']], renderProviderReplies],
  [1, 'provider-chat', 'Переговоры по заказу', 'Сообщения', 'Обсуждение задачи и согласование условий.', ['Переписки по заказам', 'Отправка сообщения'], [['Формат сделки', 'provider-deal']], renderProviderChat],
  [2, 'provider-projects', 'Проекты исполнителя', 'Мои проекты', 'Согласованные проекты и их текущий статус.', ['Список проектов'], [['Внешняя сделка', 'provider-external'], ['Безопасная сделка', 'provider-work']], renderProviderProjects],
  [2, 'provider-deal', 'Формат сотрудничества', 'Выбор сделки', 'Внешнее сотрудничество или безопасная сделка.', ['Два формата'], [['Внешняя сделка', 'provider-external'], ['Оффер', 'provider-offer']], renderProviderDeal],
  [2, 'provider-external', 'Внешняя сделка', 'Внешняя сделка', 'Договорённость, завершение и создание коммерческого кейса.', ['Условия', 'Завершение'], [['К портфолио', 'provider-portfolio']], renderProviderExternal],
  [2, 'provider-offer', 'Оффер безопасной сделки', 'Оффер', 'Согласование условий и версий оффера.', ['ТЗ и условия', 'Версии', 'Исходный замер'], [['К этапам', 'provider-work']], renderProviderOffer],
  [2, 'provider-work', 'Этапы безопасной сделки', 'Этапы и приёмка', 'Куратор, этапы, приёмка и демонстрационный расчёт.', ['Куратор', 'История событий', 'Действия по этапам'], [['К оценке результата', 'provider-results']], renderProviderWork],
  [2, 'provider-results', 'Метрики внедрения', 'Оценка результата', 'Исходный и итоговый замеры и их проверка.', ['Показатель', 'Материалы', 'Подтверждение'], [['Публичный профиль', 'provider-public']], renderProviderResults],
].forEach(screen => providerScreen(...screen));
