// @role исполнитель
'use client'

import { useNavigate } from '@/shared/routing/navigation'
import type { ContractorStep } from '@/shared/routing/routes'
import { useState } from 'react'
import { providerCatalog, providerMarketOrders, type Order } from '@/entities/order'
import { useGetOrdersQuery } from '@/entities/order/client'
import { invitationHistory, mayDiscuss, publicProfile, publication, useDemo, type Account } from '@/entities/session'
import { Action, Card, Frame } from '@/shared/ui/flow'
import { field, Form, strings, str } from '@/shared/ui/form'
import { ProjectFlow } from './project-flow'

export function OrderFlow({screen}: {screen: string}) {
  const {state, account, update} = useDemo()
  const navigate = useNavigate()
  const {data, isFetching, isError, refetch} = useGetOrdersQuery(undefined, {skip: screen !== 'provider-market'})
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [messageKey, setMessageKey] = useState(0)
  const approved = account?.verification === 'approved'
  const publicCases = account ? publicProfile(account)?.cases ?? [] : []
  const invites = state.invites.filter(invite => invite.recipient === account?.identity)
  const published = publication(state)
  const catalog = data ?? providerMarketOrders
  const available: readonly Order[] = published ? [published,...catalog] : catalog
  const find = (id: string) => {
    const invite = invites.find(order => order.id === id)
    if (published?.id === id && invite?.version !== published.version) return published
    return invite ?? available.find(order => order.id === id) ?? account?.orders?.[id]
  }
  const order = find(state.orderId ?? available[0]?.id ?? '')
  const invite = invites.find(item => item.id === order?.id)
  const canDiscuss = !!(account && order && (catalog.some(o => o.id === order.id) || mayDiscuss(state,account,order.id)))
  const canStart = !!(order && account && (catalog.some(o => o.id === order.id) ||
    state.selections?.[order.id] === account.identity || account.projects[order.id]))
  const project = order && account?.projects[order.id]
  const response = order && account?.responses[order.id]
  const thread = order && account?.threads[order.id]
  const save = (change: (target: Account) => void) => update(draft => {
    if (draft.active) change(draft.accounts[draft.active])
  })
  const go = (id: ContractorStep, nextOrder?: Order) => {
    if (nextOrder) update(draft => { draft.orderId = nextOrder.id })
    navigate(`provider-${id}`)
  }
  const openThread = (target: Order) => {
    if (!approved || invites.find(entry => entry.id === target.id)?.status === 'Отклонено') return
    update(draft => {
      if (!draft.active) return
      const a = draft.accounts[draft.active]
      a.orders ??= {}
      a.orders[target.id] ??= target
      a.threads[target.id] ??= []
      const entry = a.responses[target.id]
      if (entry?.status === 'Отправлен') entry.status = 'В обсуждении'
      const incoming = draft.invites.find(entry => entry.id === target.id && entry.recipient === a.identity)
      if (incoming?.status === 'Новое') incoming.status = 'В обсуждении'
      draft.orderId = target.id
    })
    go('chat')
  }
  const tabs = <nav className="next-actions" aria-label="Источники заказов">
    <Action to="provider-market">Открытая биржа</Action><Action to="provider-invites">Предложения сотрудничества{invites.filter(item => item.status === 'Новое').length ? ' · ' + invites.filter(item => item.status === 'Новое').length : ''}</Action>
    <Action to="provider-replies">Мои отклики</Action>
  </nav>
  const frame = (title: string, body: React.ReactNode) => <Frame role="provider" title={title}>{body}</Frame>
  const access = <Card title="Отклики после проверки"><p>Биржу можно смотреть сразу. Для переписки и предложений подтвердите профиль.</p>
    <Action to={account ? 'provider-verification' : 'provider-login'}>{account ? 'К верификации' : 'Войти'}</Action></Card>
  const row = (item: Order, label: string, action: () => void, status?: string, extra?: React.ReactNode) =>
    <Card key={item.id} title={item.title}><p>{item.industry} · {item.solution || 'Проект'}</p>
      <p>{item.problem}</p>{status && <p>{status}</p>}<div className="next-actions"><button className="secondary" onClick={action}>{label}</button>{extra}</div></Card>
  switch (screen) {
    case 'provider-market': {
      const matches = available.filter(item => {
        const q = filters.query?.toLowerCase()
        return (!q || [item.title, item.problem, item.technology].join(' ').toLowerCase().includes(q))
          && (['industry', 'solution', 'service', 'technology'] as const).every(key => !filters[key] || filters[key] === item[key])
          && (!filters.budget || (item.budget ?? Infinity) <= Number(filters.budget))
          && (!filters.weeks || (item.weeks ?? Infinity) <= Number(filters.weeks))
      })
      return frame('Биржа заказов', <>{tabs}
        <Form key={JSON.stringify(filters)} fields={[
          field('query', 'Поиск по заказам'), field('industry', 'Отрасль', {type: 'select', options: [...new Set([...providerCatalog.industries,...available.map(o => o.industry).filter(Boolean)])]}),
          field('solution', 'Тип решения', {type: 'select', options: providerCatalog.solutions}),
          field('service', 'Услуга', {type: 'select', options: providerCatalog.services}),
          field('technology', 'Технология', {type: 'select', options: providerCatalog.technologies}),
          field('budget', 'Бюджет до, ₽', {type: 'number'}), field('weeks', 'Срок до, недель', {type: 'number'}),
        ]} defaults={filters} label="Найти" submit={v => setFilters(strings(v))}>
          <button type="button" className="secondary" onClick={() => setFilters({})}>Сбросить фильтры</button>
        </Form>
        {isFetching && <p role="status">Обновляем заказы…</p>}
        {isError && <Card><p>Обновление не удалось. Показаны исходные демозаказы.</p><button className="secondary" onClick={refetch}>Повторить</button></Card>}
        {matches.length ? matches.map(item => row(item, 'Смотреть заказ', () => go('order', item))) : <Card title="Заказы не найдены" />}
      </>)
    }
    case 'provider-invites':
      return frame('Предложения сотрудничества', <>{tabs}{!approved ? access : invites.length ? invites.map(item =>
        row(item, 'Открыть приглашение', () => go('order', item), item.status)) : <Card title="Пока нет предложений" />}</>)
    case 'provider-replies':
      if (!approved) return frame('Мои отклики', access)
      return frame('Мои отклики', <>{tabs}{Object.entries(account?.responses ?? {}).map(([id, reply]) => {
        const item = find(id)
        if (!item) return null
        const incoming = invites.find(entry => entry.id === id)
        return row(item, 'Открыть заказ', () => go('order', item), reply.status, ['Отправлен', 'В обсуждении'].includes(reply.status)
          && <button className="secondary" onClick={() => update(draft => {
            if (!draft.active) return
            const a = draft.accounts[draft.active]
            a.responses[id].status = 'Отозван'
            if (incoming) {
              const entry = draft.invites.find(candidate => candidate.id === id && candidate.recipient === a.identity)
              if (entry && entry.status !== 'Отклонено') entry.status = a.threads[id] ? 'В обсуждении' : 'Новое'
            }
          })}>Отозвать</button>)
      })}{!Object.keys(account?.responses ?? {}).length && <Card title="Откликов пока нет" />}</>)
    case 'provider-projects':
      if (!approved) return frame('Мои проекты', access)
      return frame('Мои проекты', <>{Object.entries(account?.projects ?? {}).map(([id, item]) => {
        const target = find(id)
        return target && row(target, 'Открыть проект', () => go(item.kind === 'external' ? 'external'
          : ['Оффер отправлен', 'Требуются изменения'].includes(item.status) ? 'offer' : 'work', target), item.status)
      })}{!Object.keys(account?.projects ?? {}).length && <Card title="Проектов пока нет" />}</>)
    case 'provider-chat':
      if (!approved) return frame('Сообщения', access)
      return frame('Сообщения', <>
        <nav className="next-actions" aria-label="Переписки">{Object.keys(account?.threads ?? {}).map(id => {
          const target = find(id)
          return target && <button key={id} className="secondary" onClick={() => go('chat', target)}>{target.title}</button>
        })}</nav>
        {thread && order ? <Card title={order.title}>
          <div role="log" className="provider-messages">{!thread.length && <p>Начните обсуждение проекта.</p>}
            {thread.map((message, i) => <p key={i}>
              <strong>{typeof message !== 'string' && message.author === 'customer' ? 'Заказчик' : 'Вы'}</strong>{' '}
              {typeof message === 'string' ? message : message.text}</p>)}</div>
          {canDiscuss && <>
            <Form key={order.id + messageKey} fields={[field('message', 'Сообщение', {required: true, type: 'textarea'})]} label="Отправить" submit={v => {
              save(target => target.threads[order.id].push({author:'contractor',text:str(v, 'message')}))
              setMessageKey(messageKey + 1)
            }} />
            {canStart ? <Action to="provider-deal">Согласовать формат сделки</Action> :
              !response || response.status === 'Отозван' ? <Action to="provider-response">Предложить условия</Action> :
              <p>Ожидаем выбора заказчика.</p>}
          </>}
        </Card> : <Card title="Выберите переписку"><Action to="provider-market">К заказам</Action></Card>}
      </>)
  }
  if (!order || (!approved && (invite || account?.orders?.[order.id]))) return frame('Заказ недоступен', <Action to="provider-market">К бирже</Action>)
  if (screen === 'provider-order') return frame(order.title, <>
    <Card title="Бизнес-задача"><p>{order.problem}</p><h3>Предлагаемое решение</h3><p>{order.summary}</p>
      {approved && <><h3>Утверждённое ТЗ</h3><p className="preserve-lines">{order.spec}</p>{order.notes && <p className="preserve-lines">Примечания · {order.notes}</p>}
        {order.letter && <p className="preserve-lines">Письмо заказчика · {order.letter}</p>}</>}</Card>
    <Card title="Желаемые условия"><p>Бюджет: {order.budget ? order.budget.toLocaleString('ru-RU') + ' ₽' : 'по договорённости'} · срок: {order.weeks ? order.weeks + ' нед.' : 'по договорённости'}</p>
      {invite && <><p>{invite.status}</p>
        <details><summary>История приглашения</summary>
          <ol>{invitationHistory(state,invite).map((status,i) => <li key={i}>{status}</li>)}</ol>
        </details></>}{response && <p>{response.status}</p>}
      {project ? <Action to={project.kind === 'external' ? 'provider-external' : 'provider-offer'}>Открыть проект</Action>
        : response?.status === 'Отклонён' ? <p>Выбрана другая команда</p> : approved && canDiscuss && <div className="next-actions">
          {response && response.status !== 'Отозван' ? <Action to="provider-replies">Мои отклики</Action>
            : <Action primary to="provider-response">{invite ? 'Предложить свои условия' : 'Откликнуться'}</Action>}
          <button className="secondary" onClick={() => openThread(order)}>{invite ? 'Обсудить предложение' : 'Уточнить детали перед оценкой'}</button>
          {invite && !state.selections?.[order.id] && <button className="secondary" onClick={() => {
            update(draft => {
              const entry = draft.invites.find(item => item.id === invite.id && item.recipient === invite.recipient)
              if (entry) entry.status = 'Отклонено'
              if (draft.active) {
                const reply = draft.accounts[draft.active].responses[invite.id]
                if (reply) reply.status = 'Отозван'
              }
            })
            go('invites')
          }}>Отклонить предложение</button>}
        </div>}
    </Card>{!approved && access}
  </>)
  if (screen === 'provider-response') {
    if (!approved) return frame('Отклик на заказ', access)
    if (!canDiscuss || project || invite?.status === 'Отклонено' || (response && response.status !== 'Отозван')) return frame('Отклик недоступен', <Action to="provider-order">К заказу</Action>)
    return frame('Отклик на заказ', <Form draftKey={state.active + ':response:' + order.id} fields={[
      field('pricing', 'Тип стоимости', {type: 'select', options: ['Фиксированная', 'Предварительная'], required: true}),
      field('amount', 'Стоимость, ₽', {type: 'number', required: true}),
      field('weeks', 'Срок реализации, недель', {type: 'number', required: true}),
      field('letter', 'Сопроводительное письмо', {type: 'textarea'}),
      ...(publicCases.length ? [field('cases', 'Кейсы', {type: 'choices', options: publicCases.map(item => item.title)})] : []),
    ]} label="Отправить предложение" submit={v => {
      update(draft => {
        if (!draft.active) return
        const target = draft.accounts[draft.active]
        target.orders ??= {}
        target.orders[order.id] = order
        target.threads[order.id] ??= []
        target.responses[order.id] = {fields: {...strings(v), cases: Array.isArray(v.cases) ? v.cases.join(', ') : ''}, status: 'Отправлен'}
        const entry = draft.invites.find(item => item.id === order.id && item.recipient === target.identity)
        if (entry) entry.status = 'Условия предложены'
      })
      go('replies')
    }}><button type="button" className="secondary" onClick={() => openThread(order)}>Уточнить детали перед оценкой</button></Form>)
  }
  if (!account || !approved || !thread || !canStart || !canDiscuss) return frame('Согласование недоступно', <Action to="provider-chat">К переговорам</Action>)
  return <ProjectFlow screen={screen} order={order} project={project} />
}

