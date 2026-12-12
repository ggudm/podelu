// @role исполнитель
'use client'

import { useNavigate } from '@/shared/routing/navigation'
import type { ContractorStep } from '@/shared/routing/routes'
import type { Order } from '@/entities/order'
import { useDemo, type Project } from '@/entities/session'
import { Action, Card, Frame } from '@/shared/ui/flow'
import { field, Form, strings } from '@/shared/ui/form'

const workStages: Record<string, {label: string; next: string}> = {
  'Ожидает резервирования': {label: 'Отметить резервирование в демо', next: 'В работе'},
  'В работе': {label: 'Передать результат на приёмку', next: 'На приёмке'},
  'На приёмке': {label: 'Принять результат в демо', next: 'Принят'},
  'Нужна доработка': {label: 'Повторно передать результат', next: 'На приёмке'},
}
const revisable = ['Оффер отправлен', 'Требуются изменения']

export function ProjectFlow({screen, order, project}: {screen: string; order: Order; project?: Project}) {
  const { update, account } = useDemo()
  const navigate = useNavigate()
  const go = (id: ContractorStep) => navigate(`provider-${id}`)
  const frame = (title: string, content: React.ReactNode) => <Frame role="provider" title={title} intro={order.title}>{content}</Frame>
  const change = (action: (project: Project) => void) => update(draft => {
    const item = draft.active && draft.accounts[draft.active].projects[order.id]
    if (item) action(item)
  })
  const start = (kind: Project['kind'], terms: Record<string, string>) => update(draft => {
    if (!draft.active) return
    const actor = draft.accounts[draft.active]
    if (kind === 'external' && actor.projects[order.id]) return
    const item = actor.projects[order.id] ??= {kind, terms, versions: [], events: [],
      status: kind === 'external' ? 'Согласовано' : 'Оффер отправлен'}
    item.terms = terms
    item.versions.push(terms)
    if (kind === 'external') {
      const response = actor.responses[order.id]
      if (response) response.status = 'Перешёл в проект'
      const invite = draft.invites.find(entry => entry.id === order.id && entry.recipient === actor.identity)
      if (invite) invite.status = 'Перешло в проект'
    } else item.status = 'Оффер отправлен'
  })
  const projectRoute = project?.kind === 'external' ? 'provider-external'
    : project && revisable.includes(project.status) ? 'provider-offer' : 'provider-work'
  const terms = [
    field('version', 'Версия ТЗ', {required: true}), field('amount', 'Стоимость, ₽', {type: 'number', required: true}),
    field('weeks', 'Срок, недель', {type: 'number', required: true}),
    field('scope', 'Объём работ и ожидаемый результат', {type: 'textarea', required: true}),
  ]
  const defaults = project?.terms ?? {version: 'v1', amount: account?.responses[order.id]?.fields.amount ?? String(order.budget ?? ''),
    weeks: account?.responses[order.id]?.fields.weeks ?? String(order.weeks ?? ''), scope: order.summary}
  switch (screen) {
    case 'provider-deal':
      return frame('Согласуйте формат сделки', project
        ? <Card title="У заказа уже есть проект"><Action to={projectRoute}>Открыть проект</Action></Card>
        : <div className="provider-columns">
          <Card title="Внешняя сделка"><p>Зафиксируйте условия. Договор, расчёт и приёмку стороны проводят самостоятельно.</p><Action to="provider-external">Зафиксировать договорённость</Action></Card>
          <Card title="Безопасная сделка"><p>Согласуйте оффер, критерии приёмки и показатели результата.</p><Action primary to="provider-offer">Подготовить оффер</Action></Card>
        </div>)
    case 'provider-external':
      if (project?.kind === 'safe') return frame('Выбрана безопасная сделка', <Action to={projectRoute}>Открыть проект</Action>)
      return frame('Внешняя сделка', project ? <Card title="Договорённость сторон">
        <p>{project.status}</p><p>{project.terms.scope}</p><p>{project.terms.amount} ₽ · {project.terms.weeks} нед.</p>
        {project.status === 'Согласовано' ? <button className="primary" onClick={() => change(item => { item.status = 'Завершён' })}>Отметить завершённым</button>
          : <button className="secondary" onClick={() => {
            update(draft => {
              if (!draft.active) return
              const target = draft.accounts[draft.active]
              const id = 'external-' + order.id
              if (!target.cases.some(item => item.id === id)) target.cases.push({id, status: 'Черновик',
                fields: {title: order.title, type: 'Коммерческий', industry: order.industry, summary: project.terms.scope}})
              draft.editCase = id
            })
            go('case')
          }}>Добавить коммерческий кейс</button>}
      </Card> : <Form fields={[...terms, field('agreement', 'В демо обе стороны подтвердили условия', {type: 'check', required: true})]}
        defaults={defaults} label="Сохранить договорённость" submit={v => start('external', strings(v))} />)
    case 'provider-offer':
      if (project?.kind === 'external') return frame('Выбрана внешняя сделка', <Action to="provider-external">Открыть проект</Action>)
      if (project && !revisable.includes(project.status)) return frame('Условия уже согласованы', <Action to="provider-work">К этапам проекта</Action>)
      return frame('Оффер безопасной сделки', <>
        <Form fields={[...terms, field('acceptance', 'Критерии приёмки', {type: 'textarea', required: true}),
          field('payment', 'Условия расчёта', {type: 'select', options: ['По приёмке', 'По этапам'], required: true}),
          field('metric', 'Показатель эффективности', {required: true}), field('unit', 'Единица измерения', {required: true}),
          field('direction', 'Какой результат лучше', {type:'select',options:['Рост','Снижение'], required:true}),
          field('baseline', 'Исходное значение', {type: 'number', min: 0}),
          field('source', 'Источник и период исходного замера', {required: true}),
          field('metric2', 'Название второго показателя'), field('unit2', 'Единица измерения второго показателя'),
          field('baseline2', 'Исходное значение второго показателя', {type: 'number', min: 0}),
          field('source2', 'Источник и период второго замера'),
        ]} defaults={defaults} label={project ? 'Отправить новую версию' : 'Отправить оффер'} submit={v => {
          if (v.metric2 && (!v.unit2 || !v.source2)) return 'Укажите единицу измерения и источник второго показателя'
          if (!v.metric2 && (v.unit2 || v.source2 || v.baseline2)) return 'Укажите название второго показателя'
          start('safe', strings(v))
        }} />
        {project && <Card title="Согласование"><p>{project.status}</p>
          <ol>{project.versions.map((version, i) => <li key={i}>Версия {i + 1} · {version.amount} ₽</li>)}</ol>
          {project.status === 'Оффер отправлен' && <div className="next-actions">
            <button className="secondary" onClick={() => change(item => {item.status = 'Требуются изменения'})}>Запросить изменения</button>
            <button className="primary" onClick={() => {
              update(draft => {
                if (!draft.active) return
                const actor = draft.accounts[draft.active]
                const item = actor.projects[order.id]
                item.status = 'Ожидает резервирования'
                item.events.push('Стороны согласовали оффер в демо.')
                if (actor.responses[order.id]) actor.responses[order.id].status = 'Перешёл в проект'
                const invite = draft.invites.find(entry => entry.id === order.id && entry.recipient === actor.identity)
                if (invite) invite.status = 'Перешло в проект'
              })
              go('work')
            }}>Подтвердить оффер</button>
          </div>}
        </Card>}
      </>)
    case 'provider-work': {
      if (!project || project.kind !== 'safe' || revisable.includes(project.status)) return frame('Безопасная сделка',
        <Action to={project?.kind === 'external' ? projectRoute : 'provider-offer'}>К условиям сделки</Action>)
      const step = workStages[project.status]
      return frame('Безопасная сделка', <>
        <Card title="Условия и этапы"><p role="status">{project.status}</p>
          <p>{project.terms.amount} ₽ · {project.terms.weeks} нед.</p><p>{project.terms.acceptance}</p>
          <ol>{project.events.map((event, i) => <li key={i}>{event}</li>)}</ol>
          <div className="next-actions">
            {step && <button className="primary" onClick={() => change(item => {item.status = step.next; item.events.push(step.next)})}>{step.label}</button>}
            {project.status === 'Ожидает резервирования' && <button className="secondary" onClick={() => {
              change(item => { item.status = 'Требуются изменения'; item.events.push('Условия отправлены на повторное согласование.') }); go('offer')
            }}>Пересогласовать условия</button>}
            {project.status === 'На приёмке' && <button className="secondary" onClick={() => change(item => {
              item.status = 'Нужна доработка'; item.events.push('Результат возвращён на доработку.')
            })}>Запросить доработку</button>}
            {project.status === 'Принят' && <>
              {!project.events.includes('Расчёт зафиксирован в демо.') && <button className="secondary" onClick={() => change(item => {
                item.events.push('Расчёт зафиксирован в демо.')
              })}>Отметить расчёт в демо</button>}
              <Action primary to="provider-results">К оценке результата</Action>
            </>}
          </div>
        </Card>
        <Card title="Куратор"><p>Елена помогает уточнять критерии и согласовывать изменения в демопроекте.</p><Action to="provider-chat">К переписке</Action></Card>
      </>)
    }
    default: {
      if (project?.kind !== 'safe' || project.status !== 'Принят') return frame('Оценка эффективности',
        <Card title="Замеры доступны после приёмки"><Action to={projectRoute}>К проекту</Action></Card>)
      const measured = project.metricsStatus === 'Проверено'
      return frame('Оценка эффективности', <>
        <Card title={project.terms.metric}><p>Исходный замер: {project.terms.baseline || 'уточняется'} {project.terms.unit}</p><p>{project.terms.source}</p>
          {project.terms.metric2 && <p>{project.terms.metric2} · исходный замер {project.terms.baseline2 || 'уточняется'} {project.terms.unit2}</p>}
          {measured && <p>Итог: {project.metrics?.measured} {project.terms.unit}{project.terms.metric2 && ' · ' + project.metrics?.measured2 + ' ' + project.terms.unit2}</p>}
        </Card>
        {!measured && <Form fields={[
          field('measured', 'Итоговый замер, ' + project.terms.unit, {type: 'number', min: 0, required: true}),
          ...(project.terms.metric2 ? [field('measured2', 'Второй итоговый замер, ' + project.terms.unit2, {type: 'number', min: 0, required: true})] : []),
          field('evidence', 'Подтверждающий материал', {type: 'textarea', required: true}),
        ]} defaults={project.metrics} label="Отправить на проверку" submit={v => change(item => {
          item.metrics = strings(v); item.metricsStatus = 'На проверке'
        })} />}
        <Card title="Проверка данных"><p role="status">{project.metricsStatus || 'Ожидает замера'}</p>
          {project.metricsStatus === 'На проверке' && <button className="secondary" onClick={() => change(item => {
            item.metricsStatus = 'Проверено'
          })}>Подтвердить замер в демо</button>}
          {measured && <p>Публичными станут название показателя, единица, исходное и итоговое значения. Документы останутся закрытыми.</p>}
          {measured && project.terms.nda !== 'yes' && project.metrics?.nda !== 'yes' && <div className="next-actions">
            <button className="secondary" onClick={() => change(item => { item.published = !item.published })}>
              {project.published ? 'Снять замеры с публикации' : 'Опубликовать замеры'}
            </button><Action to="provider-public">Посмотреть репутацию</Action>
          </div>}
        </Card>
      </>)
    }
  }
}

