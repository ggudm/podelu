// @role заказчик
'use client'

import { useEffect, useState } from 'react'
import { useNavigate } from '@/shared/routing/navigation'
import type { CustomerStep } from '@/shared/routing/routes'
import { useDemo } from '@/entities/session'
import { providerDemoAccounts } from '@/entities/account'
import { field, Form, str, strings } from '@/shared/ui/form'
import { Action, Card, Frame } from '@/shared/ui/flow'
import { PhoneAuth } from '@/features/phone-auth'
import { Landing } from '@/widgets/landing'

import { AttachedBrief, ViewerRequest } from '@/features/request'

const contractors = [
  {id: 'contour', name: providerDemoAccounts['79000000001'].company, words: /crm|заявк|продаж|клиент/gi, reason: 'Опыт маршрутизации заявок и внедрения CRM.'},
  {id: 'metric', name: providerDemoAccounts['79000000002'].company, words: /отч[её]т|данн|аналит|дашборд/gi, reason: 'Объединяет источники данных и автоматизирует отчётность.'},
  {id: 'studio', name: providerDemoAccounts['79000000003'].company, words: /портал|сайт|кабинет|поставщик/gi, reason: 'Проектирует порталы и личные кабинеты.'},
]
const analysisStages = ['Разбираем описание задачи', 'Собираем контекст о бизнесе', 'Подбираем уточняющие вопросы']
const specification = [
  field('goal', 'Цель проекта', {type: 'textarea', required: true}),
  field('scope', 'Объём работ', {type: 'textarea', required: true}),
  field('acceptance', 'Критерии приёмки', {type: 'textarea', required: true}),
]
function Analysis({ website }: { website: string }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timers = analysisStages.map((_, index) => window.setTimeout(() => setStep(index + 1), 650 * (index + 1)))
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [])
  return <Card title="Анализ заявки">
    {website && <p>Сайт компании: {website}</p>}
    <ol aria-live="polite">{analysisStages.map((stage, index) => <li key={stage}>{stage} — {step > index ? 'готово' : step === index ? 'в работе' : 'в очереди'}</li>)}</ol>
    <Action to="client-brief" primary>К вопросам</Action>
  </Card>
}

function recommend(problem: string) {
  if (/заявк|crm|продаж/i.test(problem)) return 'Объединить каналы в CRM, настроить маршрутизацию и контроль обработки заявок.'
  if (/отч[её]т|данн|аналит/i.test(problem)) return 'Объединить источники данных и автоматизировать отчётность.'
  return 'Описать текущий процесс, автоматизировать ручные этапы и проверить результат на пилоте.'
}

export function CustomerFlow({screen}: {screen: string}) {
  const {state, update} = useDemo()
  const navigate = useNavigate()
  const [pair, setPair] = useState(0)
  const c = state.customer
  const value = (key: string) => typeof c[key] === 'string' ? c[key] : ''
  const draftKey = (step: string) => value('draftId') && value('draftId') + ':' + step
  const save = (values: typeof c) => update(draft => { Object.assign(draft.customer, values) })
  const go = (id: CustomerStep) => navigate(`client-${id}`)
  if (screen === 'client-login') return <PhoneAuth role="client" stage="phone" />
  if (screen === 'client-code') return <PhoneAuth role="client" stage="code" />
  if (screen === 'client-name') return <PhoneAuth role="client" stage="register" />
  const problems = Array.isArray(c.problems) ? c.problems : [value('problem') || 'Опишите задачу бизнеса']
  const solutions = Array.isArray(c.solutions) ? c.solutions : problems.map(recommend)
  const frame = (title: string, children: React.ReactNode, intro?: string) => <Frame role="client" title={title} intro={intro}>{children}</Frame>
  switch (screen) {
    case 'home-client':
      return <Landing role="client">
        <ViewerRequest />
      </Landing>
    case 'client-company':
      return frame('Расскажите о бизнесе', <>
        {value('attachment') && <AttachedBrief storageKey={value('attachment')} name={value('fileName')} />}
        <Form draftKey={draftKey('company')} fields={[field('website', 'Сайт компании', {type: 'url'}),
        field('business', 'Чем занимается компания', {type: 'textarea'})]} defaults={c} label="Отправить заявку" submit={v => {
          save(strings(v)); go('done')
        }} /></>, 'Оба поля можно пропустить.')
    case 'client-done':
      return frame('Заявка отправлена', <Analysis website={value('website')} />)
    case 'client-brief':
      return frame('Вопросы о бизнесе', <Form draftKey={draftKey('brief')} fields={[
        field('industry', 'Отрасль', {type: 'select', required: true, options: ['Торговля', 'Услуги', 'Производство', 'ИТ', 'Другая']}),
        field('areas', 'Области работы', {type: 'choices', options: ['Продажи', 'Работа с клиентами', 'Внутренние процессы', 'Аналитика']}),
        field('expected', 'Какой результат хотите получить?', {type: 'textarea', required: true}),
        field('additional', 'Дополнительные проблемы, по одной на строку', {type: 'textarea'}),
      ]} defaults={c} label="Проверить информацию" submit={v => {
        const items = [...new Set([value('problem'), ...str(v, 'additional').split('\n').map(item => item.trim())].filter(Boolean))]
        const choices = v.areas
        save({...strings(v), areas: Array.isArray(choices) ? choices : [], problems: items.length ? items : [str(v, 'expected')],
          solutions: (items.length ? items : [str(v, 'expected')]).map(recommend)})
        go('review')
      }} />)
    case 'client-review':
      return frame('Профиль бизнеса и решения', <>
        <Card title="Профиль бизнеса">
          <Form draftKey={draftKey('profile')} fields={[field('business', 'Описание бизнеса', {type: 'textarea'}), field('industry', 'Отрасль'),
            field('expected', 'Желаемый результат', {type: 'textarea'})]} defaults={c} label="Сохранить профиль" submit={v => save(strings(v))} />
        </Card>
        <Card title="Проблема и решение">
          {problems.length > 1 && <div className="next-actions">{problems.map((_, i) =>
            <button type="button" className="secondary" aria-pressed={i === pair} key={i} onClick={() => setPair(i)}>Проблема {i + 1}</button>)}</div>}
          <Form draftKey={draftKey('solution' + pair)} key={pair} fields={[field('problem', 'Проблема', {type: 'textarea', required: true}),
            field('solution', 'Решение', {type: 'textarea', required: true})]} defaults={{problem: problems[pair], solution: solutions[pair]}}
            label="Сохранить решение" submit={v => {
              const nextProblems = [...problems]; const nextSolutions = [...solutions]
              nextProblems[pair] = str(v, 'problem'); nextSolutions[pair] = str(v, 'solution')
              save({problems: nextProblems, solutions: nextSolutions})
            }} />
        </Card>
        <button type="button" className="primary" onClick={() => {
          save({goal: value('expected') || problems.join('\n'), scope: solutions.join('\n'), acceptance: 'Проверить согласованные сценарии на пилоте и зафиксировать результат.'})
          go('spec')
        }}>Утвердить и сформировать ТЗ</button>
      </>)
    case 'client-spec':
      return frame('Техническое задание', <>
        <Form draftKey={draftKey('spec')} fields={[...specification, field('notes', 'Примечания', {type: 'textarea'}),
          field('priceMin', 'Бюджет от, ₽', {type: 'number'}), field('priceMax', 'Бюджет до, ₽', {type: 'number'}),
          field('weeksMin', 'Срок от, недель', {type: 'number'}), field('weeksMax', 'Срок до, недель', {type: 'number'}),
          field('message', 'Что уточнить в ТЗ?', {type: 'textarea'})]}
          defaults={{...c, message: ''}} label="Подобрать подрядчиков" submit={(v, intent) => {
            for (const [min, max] of [['priceMin', 'priceMax'], ['weeksMin', 'weeksMax']]) {
              if (v[min] && v[max] && Number(v[min]) > Number(v[max])) return {fields: {[max]: 'Верхняя граница должна быть не меньше нижней'}}
            }
            const {message, ...draft} = strings(v)
            if (intent === 'chat') {
              if (!message) return {fields: {message: 'Напишите, что нужно уточнить'}}
              save({...draft, scope: draft.scope + '\n\nУточнение: ' + message,
                messages: [...(Array.isArray(c.messages) ? c.messages : []), message]})
              return
            }
            save(draft)
            go('match')
          }}><button className="secondary" type="submit" value="chat">Добавить уточнение</button></Form>
        <Card title="Пожелания к условиям"><p>Ориентир для демопроекта — 350–780 тыс. ₽ и 6–12 недель. Бюджет и сроки обсуждаются с исполнителем.</p></Card>
        {Array.isArray(c.messages) && c.messages.length > 0 && <Card title="История уточнений">
          <ul>{c.messages.map((message, index) => <li key={index}>{message}</li>)}</ul>
        </Card>}
      </>)
    case 'client-match':
    case 'client-exchange': {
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
                  spec: specification.map(section => value(section.name)).join('\n\n'), notes: value('notes'),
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

