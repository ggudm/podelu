// @role исполнитель
'use client'

import { Badge, Button } from '@/shared/ui/kit'
import { ArrowUpRight, BadgeCheck } from '@/shared/ui/icons'
import ui from './cabinet.module.css'

import { useNavigate } from '@/shared/routing/navigation'
import type { ContractorStep } from '@/shared/routing/routes'
import { useState } from 'react'
import { providerCatalog, providerMarketOrders } from '@/entities/order'
import { publication, publicResult, useDemo, type Account } from '@/entities/session'
import { field, Form, str, strings, type Values } from '@/shared/ui/form'
import { Action, Card, Frame } from './cabinet'
import { Logo, LogoEditor } from './logo'
import styles from './profile.module.css'

export const statuses: Record<string,string> = {
  none: 'Требуется верификация', pending: 'На проверке', revision: 'Нужны уточнения', approved: 'Допущен',
  rejected: 'Отклонён', unresolved: 'Допуск к оплачиваемым заказам пока не определён',
}
const legalTypes = ['Юридическое лицо', 'ИП', 'Самозанятый', 'Физлицо без специального статуса']
const catalogs = [
  field('services', 'Услуги', {type: 'choices', options: providerCatalog.services, required: true}),
  field('solutions', 'Типы решений', {type: 'choices', options: providerCatalog.solutions, required: true}),
  field('technologies', 'Технологии', {type: 'choices', options: providerCatalog.technologies, required: true}),
  field('industries', 'Отрасли', {type: 'choices', options: providerCatalog.industries, required: true}),
]
const profileFields = [
  field('company', 'Имя или название', {required: true}),
  field('format', 'Формат команды', {type: 'select', options: ['Индивидуальный специалист', 'Команда специалистов', 'ИТ-компания или студия'], required: true}),
  field('about', 'О вашей работе', {type: 'textarea', required: true}), ...catalogs,
  field('suggestion', 'Предложить значение для справочника (необязательно)'),
  field('region', 'Город или регион', {required: true}),
  field('workMode', 'Режим работы', {type: 'select', options: ['Удалённо', 'Очно', 'Оба варианта'], required: true}),
  field('teamSize', 'Размер команды (необязательно)', {type: 'number'}),
  field('minBudget', 'Минимальный бюджет, ₽ (необязательно)', {type: 'number'}),
  field('website', 'Сайт (необязательно)', {type: 'url'}),
  field('professionalLink', 'Профессиональный профиль (необязательно)', {type: 'url'}),
  field('portfolioLink', 'Ссылка на портфолио (необязательно)', {type: 'url'}),
  field('achievements', 'Достижения (необязательно)', {type: 'textarea'}),
]

export function Portfolio({screen, account}: {screen: string; account: Account}) {
  const { state, update } = useDemo()
  const published = publication(state)
  const selectedOrder = published && published.id === state.orderId ? published : providerMarketOrders.find(order => order.id === state.orderId)
  const navigate = useNavigate()
  const [legalType, setLegalType] = useState(account.legal.type ?? '')
  const [example, setExample] = useState(false)
  const [editingLegal, setEditingLegal] = useState(false)
  const [saved, setSaved] = useState(false)
  const save = (change: (target: Account) => void) => update(draft => {
    if (draft.active) change(draft.accounts[draft.active])
  })
  const go = (id: ContractorStep) => navigate(`provider-${id}`)
  const frame = (title: string, body: React.ReactNode) => <Frame title={title}>{body}</Frame>
  switch (screen) {
    case 'provider-profile':
      return frame('Профессиональный профиль', <>
        <Card title={statuses[account.verification]}>
          <p>Формат команды видят заказчики. Юридический статус и реквизиты указываются отдельно в настройках.</p>
          <div className={ui.actions}>
            <Action to="provider-settings">Настройки проверки</Action>
            <Action to="provider-portfolio">Профиль и портфолио</Action>
          </div>
        </Card>
        <Card title="Представление команды">
          <LogoEditor />
          <p>Заполните основные поля и выберите хотя бы один вариант в каждом справочнике. Черновик останется в этой вкладке.</p>
        </Card>
        <div className={styles.editor}>
          <Form draftKey={account.identity + ':profile'} fields={profileFields} defaults={{...account.profile, company: account.company || account.name}} label="Сохранить профиль" submit={v => {
            save(target => {
              target.company = str(v, 'company')
              Object.assign(target.profile, strings(v))
              for (const {name} of catalogs) if (Array.isArray(v[name])) target.profile[name] = v[name]
            })
            if (account.company) go('portfolio')
            else if (!selectedOrder) go('market')
            else go(account.verification === 'approved' ? 'response' : 'verification')
          }} />
        </div>
      </>)
    case 'provider-settings':
      return frame('Настройки', <>
        <Card title="Допуск к заказам"><p>{statuses[account.verification]}</p>
          <p>Юридический статус — {account.legal.type || 'не указан'}. Реквизиты доступны только для проверки.</p>
          <div className={ui.actions}><Action to="provider-verification">Юридические данные</Action>
            <Action to="provider-profile">{account.company ? 'Редактировать профиль' : 'Продолжить заполнение профиля'}</Action>
          </div>
        </Card>
        <div onChange={() => setSaved(false)}>
          <Form fields={[field('name', 'ФИО', {required: true}), field('email', 'Электронная почта', {type: 'email'}),
            field('mail', 'Уведомлять по почте', {type: 'check'}), field('hideRegion', 'Скрыть регион в публичном профиле', {type: 'check'})]}
            defaults={{name: account.name, email: account.profile.email, mail: account.profile.mail === 'yes', hideRegion: account.profile.hideRegion === 'yes'}}
            label="Сохранить" submit={v => {
              if (v.mail && !v.email) return {fields: {email: 'Укажите почту для уведомлений'}}
              save(target => {
                target.name = str(v, 'name')
                Object.assign(target.profile, {email: str(v, 'email'), mail: v.mail ? 'yes' : '', hideRegion: v.hideRegion ? 'yes' : ''})
              })
              setSaved(true)
            }} />
          {saved && <p role="status">Настройки сохранены</p>}
        </div>
        <Button variant="outline" onClick={() => {
          update(draft => { delete draft.active; delete draft.orderId; delete draft.editCase })
          go('login')
        }}>Выйти</Button>
      </>)
    case 'provider-verification': {
      const entity = legalType === legalTypes[0]
      const entrepreneur = legalType === legalTypes[1]
      const requiresLegal = Boolean(legalType && legalType !== legalTypes[3])
      const exampleValues: Values = example ? {inn: entity ? '7701234567' : '770123456789', legalName: entity ? 'ООО Пример' : account.name,
        registrationId: entity ? '1237700123456' : '323770012345678', representative: account.name, role: 'Руководитель', selfStatus: true} : {}
      const pending = account.verification === 'pending'
      const approved = account.verification === 'approved'
      const unresolved = account.verification === 'unresolved'
      const canRespond = selectedOrder && !account.projects[selectedOrder.id] &&
        (!account.responses[selectedOrder.id] || account.responses[selectedOrder.id].status === 'Отозван')
      if (!editingLegal && (pending || approved || unresolved)) {
        return frame('Юридические данные', <section className={ui.receipt}>
          <div role="status">
            <Badge tone={approved ? 'success' : pending ? 'info' : 'warning'}>{statuses[account.verification]}</Badge>
            <h2>{pending ? 'Анкета отправлена на проверку' : approved ? 'Проверка пройдена' : 'Данные сохранены'}</h2>
            <p>{pending ? 'Проверяем ваши реквизиты. Статус можно посмотреть в настройках.'
              : approved ? 'Теперь вы можете отправлять отклики и обсуждать проекты с заказчиками.'
              : 'Для откликов на оплачиваемые заказы выберите другой юридический статус и подтвердите реквизиты.'}</p>
          </div>
          {canRespond && <div className={ui.orderNote}>
            <strong>{selectedOrder.title}</strong>
            <p>{approved ? 'Осталось указать стоимость и срок выполнения.' : 'Отклик ещё не отправлен. После проверки вы сможете указать стоимость и срок.'}</p>
          </div>}
          <div className={ui.actions}>
            {approved && canRespond && <Action primary to="provider-response">Перейти к отклику</Action>}
            <Action primary={!approved || !canRespond} to="provider-market">К заказам</Action>
            {!pending && <Button variant="outline" onClick={() => setEditingLegal(true)}>Изменить данные</Button>}
          </div>
          {pending && <details className={ui.demo}>
            <summary>Деморежим · результат проверки</summary>
            <p>В демоверсии можно выбрать результат, чтобы продолжить без ожидания.</p>
            <div className={ui.actions}>
              <Button onClick={() => save(target => { target.verification = 'approved' })}>
                <BadgeCheck size={18}/>Проверка пройдена
              </Button>
              <Button variant="outline" onClick={() => save(target => { target.verification = 'revision' })}>Нужны уточнения</Button>
              <Button variant="outline" onClick={() => save(target => { target.verification = 'rejected' })}>Отказ</Button>
            </div>
          </details>}
        </section>)
      }
      return frame('Юридические данные', <>
        <div className={ui.legalIntro}>
          <h2>{account.verification === 'revision' ? 'Уточните реквизиты' : 'Подтвердите данные для откликов'}</h2>
          {account.verification === 'revision' ? <p>Проверьте реквизиты и полномочия представителя, затем отправьте анкету повторно.</p>
            : account.verification === 'rejected' ? <p>Анкету отклонили. Уточните полномочия представителя и отправьте данные повторно.</p>
            : <p>Выберите, от чьего имени будете работать. Реквизиты нужны для проверки и не видны в публичном профиле.</p>}
          {canRespond && <p>После проверки вы сможете откликнуться на заказ «{selectedOrder.title}».</p>}
          {editingLegal && <Button variant="outline" onClick={() => setEditingLegal(false)}>Отменить изменения</Button>}
        </div>
        <Card><label className="field"><span id="legal-type-label">Юридический статус</span>
          <select aria-labelledby="legal-type-label" value={legalType} onChange={e => { setLegalType(e.target.value); setExample(false) }}>
          <option value="">Выберите вариант</option>{legalTypes.map(type => <option key={type}>{type}</option>)}
        </select></label></Card>
        {legalType && <Form key={legalType} fields={[
          ...(requiresLegal ? [
            field('inn', 'ИНН', {required: true, pattern: entity ? /^\d{10}$/ : /^\d{12}$/}),
            field('legalName', entity ? 'Юридическое наименование' : 'ФИО', {required: true}),
            ...(entity || entrepreneur ? [field('registrationId', entity ? 'ОГРН' : 'ОГРНИП',
              {required: true, pattern: entity ? /^\d{13}$/ : /^\d{15}$/})] : [field('selfStatus', 'Подтверждаю статус самозанятого', {type: 'check', required: true})]),
            ...(entity ? [field('representative', 'ФИО представителя', {required: true}), field('role', 'Должность', {required: true})] : []),
          ] : []), field('comment', 'Комментарий менеджеру', {type: 'textarea'}),
        ]} defaults={{...(account.legal.type === legalType ? account.legal : {}), selfStatus: account.legal.selfStatus === 'yes', ...exampleValues}}
          label={requiresLegal ? 'Отправить на проверку' : 'Сохранить данные'} submit={v => {
            save(target => {
              target.verification = requiresLegal ? 'pending' : 'unresolved'
              target.legal = {...strings(v), type: legalType, selfStatus: v.selfStatus ? 'yes' : ''}
            })
            setEditingLegal(false)
          }}>
          {requiresLegal && <Button type="button" variant="outline" onClick={() => setExample(true)}>Подставить пример по ИНН</Button>}
        </Form>}
      </>)
    }
    case 'provider-case': {
      const existing = account.cases.find(item => item.id === state.editCase)
      return frame(existing ? 'Редактировать кейс' : 'Добавить кейс', <Form draftKey={account.identity + ':case:' + (existing?.id ?? 'new')} fields={[
        field('type', 'Тип кейса', {type: 'select', options: ['Коммерческий', 'Некоммерческий'], required: true}),
        field('title', 'Название проекта', {required: true}), field('industry', 'Отрасль', {type: 'select', options: providerCatalog.industries, required: true}),
        field('role', 'Ваша роль и вклад', {required: true}), field('period', 'Период реализации', {required: true}),
        field('entity', 'Через какое юрлицо выполнялись работы'), field('entityRelation', 'ИНН и связь с другим юрлицом'),
        field('summary', 'Задача, решение и результат для публичного профиля', {type: 'textarea', required: true}),
        field('nda', 'Обезличить кейс под NDA', {type: 'check'}), field('contract', 'Договор или заказ'), field('evidence', 'Акт или подтверждение выполнения'),
      ]} defaults={{...existing?.fields, nda: existing?.fields.nda === 'yes'}} label="Сохранить черновик" submit={(v, intent) => {
        if (intent === 'review' && v.type === 'Коммерческий' && (!v.contract || !v.evidence)) return 'Укажите договор и подтверждение выполнения'
        save(target => {
          const item = {id: existing?.id ?? crypto.randomUUID(), fields: {...strings(v), nda: v.nda ? 'yes' : ''},
            status: intent === 'review' ? 'На проверке' : 'Черновик'}
          target.cases = [...target.cases.filter(entry => entry.id !== item.id), item]
        })
        go('portfolio')
      }}><Button variant="outline" type="submit" value="review">Отправить на проверку</Button></Form>)
    }
    default: {
      const publicMode = screen === 'provider-public'
      const projects = Object.values(account.projects).filter(project => project.kind === 'safe' && project.status === 'Принят' && (!publicMode || publicResult(project)))
      const verified = projects.filter(project => project.metricsStatus === 'Проверено')
      return frame(publicMode ? 'Публичный профиль' : 'Профиль и портфолио', <>
        <Card title={account.company || account.name}>
          <Logo value={account.profile.logo} />
          <p>{[account.profile.format, account.profile.workMode, account.profile.teamSize && 'Человек в команде — ' + account.profile.teamSize].filter(Boolean).join(' · ')}</p>
          <p>{statuses[account.verification]}</p><p>{account.profile.about}</p>
          {(!publicMode || account.profile.hideRegion !== 'yes') && <p>{account.profile.region}</p>}
          {catalogs.map(({name, label}) => Array.isArray(account.profile[name]) && <p key={name}><strong>{label} </strong>{account.profile[name].join(', ')}</p>)}
          {account.profile.minBudget && <p>Проекты от {Number(account.profile.minBudget).toLocaleString('ru-RU')} ₽</p>}
          {account.profile.achievements && <p className="preserve-lines"><strong>Достижения </strong>{account.profile.achievements}</p>}
          <div className={ui.actions}>
            {Object.entries({website: 'Сайт', professionalLink: 'Профессиональный профиль', portfolioLink: 'Портфолио команды'}).map(([key, label]) => {
              const url = account.profile[key]
              return typeof url === 'string' && /^https?:\/\//i.test(url) &&
                <a key={key} href={url} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={18}/></a>
            })}
          </div>
          <div className={ui.actions}>{publicMode ? <Action to="provider-portfolio">К портфолио</Action> : <>
            <Action to="provider-profile">Редактировать профиль</Action><Action to="provider-public">Публичный профиль</Action>
            <Button onClick={() => { update(draft => { delete draft.editCase }); go('case') }}>Добавить кейс</Button>
          </>}</div>
        </Card>
        <Card title="Репутация"><p>Подтверждённые коммерческие кейсы: {account.cases.filter(item => item.status === 'Подтверждён' && (!publicMode || item.fields.nda !== 'yes') && item.fields.type === 'Коммерческий').length}</p>
          <p>Принято безопасных сделок: {projects.length}. С проверенными метриками: {verified.length}.</p></Card>
        {account.cases.filter(item => !publicMode || (item.status === 'Подтверждён' && item.fields.nda !== 'yes')).map(item => <Card key={item.id}
          title={item.fields.nda === 'yes' ? (item.fields.industry || 'Проект') + ' · кейс под NDA' : item.fields.title}>
          <p>{item.status}</p><p>{item.fields.summary}</p>
          {!publicMode && <div className={ui.actions}>
            <Button variant="outline" onClick={() => { update(draft => { draft.editCase = item.id }); go('case') }}>Редактировать кейс</Button>
            {item.status === 'На проверке' && <Button variant="outline" onClick={() => save(target => {
              const entry = target.cases.find(entry => entry.id === item.id)
              if (entry) entry.status = 'Подтверждён'
            })}>Подтвердить кейс в демо</Button>}
          </div>}
        </Card>)}
        {verified.filter(item => !publicMode || publicResult(item)).map((item, index) =>
          <Card key={index} title="Подтверждённый результат безопасной сделки">
            <p>{item.terms.metric} · {item.terms.baseline ? item.terms.baseline + ' → ' : ''}{item.metrics?.measured} {item.terms.unit}</p>
            {!publicMode && item.terms.metric2 && <p>{item.terms.metric2} · {item.terms.baseline2 ? item.terms.baseline2 + ' → ' : ''}{item.metrics?.measured2} {item.terms.unit2}</p>}
          </Card>)}
      </>)
    }
  }
}

