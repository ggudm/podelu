// @role заказчик
'use client'

import { useNavigate } from '@/shared/routing/navigation'
import type { CustomerStep } from '@/shared/routing/routes'
import { useDemo } from '@/entities/session'
import { providerDemoAccounts } from '@/entities/account'
import { field, Form } from '@/shared/ui/form'
import { Action, Card, Frame } from '@/shared/ui/flow'
import { PhoneAuth } from '@/features/phone-auth'
import { Landing } from '@/widgets/landing'

import { Analysis, Brief, CompanyContext } from './diagnosis'
import { approved, snapshot } from '../model/specification'
import { Review, Specification } from './review'
import { ViewerRequest } from '@/features/request'

const contractors = [
  {id: 'contour', name: providerDemoAccounts['79000000001'].company, words: /crm|заявк|продаж|клиент/gi, reason: 'Опыт маршрутизации заявок и внедрения CRM.'},
  {id: 'metric', name: providerDemoAccounts['79000000002'].company, words: /отч[её]т|данн|аналит|дашборд/gi, reason: 'Объединяет источники данных и автоматизирует отчётность.'},
  {id: 'studio', name: providerDemoAccounts['79000000003'].company, words: /портал|сайт|кабинет|поставщик/gi, reason: 'Проектирует порталы и личные кабинеты.'},
]
export function CustomerFlow({screen}: {screen: string}) {
  const {state, update} = useDemo()
  const navigate = useNavigate()
  const c = state.customer
  const value = (key: string) => typeof c[key] === 'string' ? c[key] : ''
  const save = (values: typeof c) => update(draft => { Object.assign(draft.customer, values) })
  const go = (id: CustomerStep) => navigate(`client-${id}`)
  if (screen === 'client-login') return <PhoneAuth role="client" stage="phone" />
  if (screen === 'client-code') return <PhoneAuth role="client" stage="code" />
  if (screen === 'client-name') return <PhoneAuth role="client" stage="register" />
  const frame = (title: string, children: React.ReactNode, intro?: string) => <Frame role="client" title={title} intro={intro}>{children}</Frame>
  switch (screen) {
    case 'home-client':
      return <Landing role="client">
        <ViewerRequest />
      </Landing>
    case 'client-company':
      return frame('Расскажите о бизнесе', <CompanyContext key={value('draftId')} />, 'Оба поля можно пропустить.')
    case 'client-done':
      return frame('Заявка отправлена', <Analysis />)
    case 'client-brief':
      return frame('Вопросы о бизнесе', <Brief key={value('draftId')} />, 'Ответы помогут уточнить задачу и подобрать решение.')
    case 'client-review':
      return frame('Профиль бизнеса и решения', <Review key={value('draftId')}/>, 'Сверьте данные перед формированием ТЗ. Рекомендации и оценка рассчитаны по демоправилам.')
    case 'client-spec':
      return frame('Техническое задание', <Specification/>, 'Чтобы изменить требования, вернитесь к диагностике. Примечания хранятся отдельно.')
    case 'client-match':
    case 'client-exchange': {
      if (!approved(c)) return frame('Подбор подрядчиков', <Card title="Сначала утвердите актуальную версию ТЗ">
        <Action primary to={c.confirmed ? 'client-spec' : 'client-review'}>{c.confirmed ? 'Проверить ТЗ' : 'К диагностике'}</Action>
      </Card>)
      const exchange = screen === 'client-exchange'
      const query = [value('problem'), value('scope'), value('notes')].join(' ')
      const ranked = contractors.filter(company => Object.values(state.accounts).some(account =>
        account.identity === company.id && account.verification === 'approved')).map(company => ({
          ...company, score: new Set(query.toLowerCase().match(company.words) ?? []).size,
        })).sort((a, b) => b.score - a.score)
      const sent = Array.isArray(c.sent) ? c.sent : []
      const options = ranked.filter(company => !sent.includes(company.id)).map(company => company.name)
      return frame(exchange ? 'Биржа подрядчиков' : 'Рекомендованные подрядчики', <>
        {ranked.map(company => <Card title={company.name} key={company.id}>
          <p><strong>Почему рекомендуем</strong> · {company.reason}</p>
          {sent.includes(company.id) && <p>Предложение отправлено</p>}
        </Card>)}
        {options.length > 0 && <Form key={options.join('|')} fields={[field('recipients', 'Выберите подрядчиков', {type: 'choices', options, required: exchange})]}
          defaults={{recipients: c.picked ?? []}} label={exchange ? 'Отправить предложение' : 'Продолжить на бирже'} submit={v => {
            const names = Array.isArray(v.recipients) ? v.recipients : []
            if (!exchange) { save({picked: names}); go('exchange'); return }
            const recipients = ranked.filter(company => names.includes(company.name))
            const id = value('draftId') || crypto.randomUUID()
            update(draft => {
              for (const company of recipients) if (!draft.invites.some(item => item.id === id && item.recipient === company.id)) {
                draft.invites.push({id, recipient: company.id, status: 'Новое', title: (value('problem') || 'Новый проект').slice(0, 100),
                  problem: value('problem'), industry: value('industry'), summary: value('scope'),
                  spec: snapshot(c), notes: value('notes'),
                  budget: Number(value('priceMax') || value('priceMin')) || undefined,
                  weeks: Number(value('weeksMax') || value('weeksMin')) || undefined})
              }
              Object.assign(draft.customer, {draftId: id, sent: [...new Set([...sent, ...recipients.map(item => item.id)])], picked: []})
            })
          }} />}
        {exchange && <Action to="client-dashboard">Главная заказчика</Action>}
      </>)
    }
    default:
      return frame('Кабинет заказчика', <Action to="client-exchange" primary>Открыть биржу</Action>)
  }
}

