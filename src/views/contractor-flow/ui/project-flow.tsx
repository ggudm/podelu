// @role исполнитель
'use client'

import { Agreement } from '@/widgets/agreement'
import { Button } from '@/shared/ui/kit'
import ui from './cabinet.module.css'

import { useState } from 'react'
import { useNavigate } from '@/shared/routing/navigation'
import type { ContractorStep } from '@/shared/routing/routes'
import type { Order } from '@/entities/order'
import { negotiating, revision, useDemo, type Project } from '@/entities/session'
import { Action, Card, Frame } from './cabinet'
import { field, Form, strings } from '@/shared/ui/form'

const workStages: Record<string, {label: string; next: string}> = {
  'Ожидает резервирования': {label: 'Отметить резервирование в демо', next: 'В работе'},
  'В работе': {label: 'Передать результат на приёмку', next: 'На приёмке'},
  'На приёмке': {label: 'Принять результат в демо', next: 'Принят'},
  'Нужна доработка': {label: 'Повторно передать результат', next: 'На приёмке'},
}


export function ProjectFlow({screen, order, project}: {screen: string; order: Order; project?: Project}) {
  const { update, updateAgreement, account } = useDemo()
  const navigate = useNavigate()
  const [stageError,setStageError] = useState('')
  const go = (id: ContractorStep) => navigate(`provider-${id}`)
  const frame = (title: string, content: React.ReactNode) => <Frame title={title} intro={order.title}>{content}</Frame>
  const change = (action: (project: Project) => void) => update(draft => {
    const item = draft.active && draft.accounts[draft.active].projects[order.id]
    if (item) action(item)
  })
  const projectRoute = project?.kind === 'external' ? 'provider-external'
    : project && negotiating.includes(project.status) ? 'provider-offer' : 'provider-work'
  if (!account) return null
  switch (screen) {
    case 'provider-deal':
      return frame('Согласуйте формат сделки', project
        ? <Card title="У заказа уже есть проект"><Action to={projectRoute}>Открыть проект</Action></Card>
        : <div className={ui.columns}>
          <Card title="Внешняя сделка"><p>Зафиксируйте условия. Договор, расчёт и приёмку стороны проводят самостоятельно.</p><Action to="provider-external">Зафиксировать договорённость</Action></Card>
          <Card title="Безопасная сделка"><p>Платформа фиксирует версии и этапы. Куратор поможет согласовать изменения. Оплата и резервирование проходят в деморежиме.</p><Action primary to="provider-offer">Подготовить оффер</Action></Card>
        </div>)
    case 'provider-external':
    case 'provider-offer': {
      const external = screen === 'provider-external'
      const kind = external ? 'external' : 'safe'
      if (project && project.kind !== kind) return frame(external ? 'Выбрана безопасная сделка' : 'Выбрана внешняя сделка',
        <Action to={projectRoute}>Открыть проект</Action>)
      return frame(external ? 'Внешняя сделка' : 'Оффер безопасной сделки', <>
        <Agreement team={account} order={account.orders?.[order.id] ?? order} kind={kind} side="contractor"/>
        <div className={ui.actions}>
          <Action to="provider-chat">К переписке</Action>
          {project && !external && !negotiating.includes(project.status) &&
            <Action primary to="provider-work">К этапам проекта</Action>}
          {external && project?.status === 'Завершён' && <Button onClick={() => {
            update(draft => {
              if (!draft.active) return
              const target = draft.accounts[draft.active]
              const id = 'external-' + order.id
              if (!target.cases.some(item => item.id === id)) target.cases.push({id,status:'Черновик',
                fields:{title:order.title,type:'Коммерческий',industry:order.industry,price:project.terms.amount,
                  task:order.problem,solution:project.terms.scope}})
              draft.editCase = id
            })
            go('case')
          }}>Добавить коммерческий кейс</Button>}
        </div>
      </>)
    }
    case 'provider-work': {
      if (!project || project.kind !== 'safe' || negotiating.includes(project.status)) return frame('Безопасная сделка',
        <Action to={project?.kind === 'external' ? projectRoute : 'provider-offer'}>К условиям сделки</Action>)
      const step = workStages[project.status]
      return frame('Безопасная сделка', <>
        <Card title="Условия и этапы"><p role="status">{project.status}</p>
          <p>{project.terms.amount} ₽ · {project.terms.weeks} нед.</p><p>{project.terms.acceptance}</p>
          <ol>{project.events.map((event, i) => <li key={i}>{event}</li>)}</ol>
          <div className={ui.actions}>
            {stageError && <p role="alert">{stageError}</p>}
            {step && <Button onClick={async () => {
              setStageError('')
              try {
                await updateAgreement(draft => {
                  const actor = draft.active && draft.accounts[draft.active]
                  if (!actor || actor.identity !== account.identity || actor.verification !== 'approved') return
                  const item = actor.projects[order.id]
                  if (!item || item.status !== project.status || revision(item) !== revision(project)) return
                  item.status = step.next
                  item.events.push(step.next)
                })
              } catch {setStageError('Не удалось сохранить этап. Проверьте хранилище браузера.')}
            }}>{step.label}</Button>}
            <Action to="provider-offer">Условия и история версий</Action>
            {project.status === 'На приёмке' && <Button variant="outline" onClick={() => change(item => {
              item.status = 'Нужна доработка'; item.events.push('Результат возвращён на доработку.')
            })}>Запросить доработку</Button>}
            {project.status === 'Принят' && <>
              {!project.events.includes('Расчёт зафиксирован в демо.') && <Button variant="outline" onClick={() => change(item => {
                item.events.push('Расчёт зафиксирован в демо.')
              })}>Отметить расчёт в демо</Button>}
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
          {project.terms.metric3 && <p>{project.terms.metric3} · исходный замер {project.terms.baseline3 || 'уточняется'} {project.terms.unit3}</p>}
          {measured && project.terms.metric3 && <p>Итог третьего показателя · {project.metrics?.measured3} {project.terms.unit3}</p>}
          {measured && <p>Итог: {project.metrics?.measured} {project.terms.unit}{project.terms.metric2 && ' · ' + project.metrics?.measured2 + ' ' + project.terms.unit2}</p>}
        </Card>
        {!measured && <Form fields={[
          field('measured', 'Итоговый замер, ' + project.terms.unit, {type: 'number', min: 0, required: true}),
          ...(project.terms.metric2 ? [field('measured2', 'Второй итоговый замер, ' + project.terms.unit2, {type: 'number', min: 0, required: true})] : []),
          ...(project.terms.metric3 ? [field('measured3', 'Третий итоговый замер, ' + project.terms.unit3, {type: 'number', min: 0, required: true})] : []),
          field('evidence', 'Подтверждающий материал', {type: 'textarea', required: true}),
        ]} defaults={project.metrics} label="Отправить на проверку" submit={v => change(item => {
          item.metrics = strings(v); item.metricsStatus = 'На проверке'
        })} />}
        <Card title="Проверка данных"><p role="status">{project.metricsStatus || 'Ожидает замера'}</p>
          {project.metricsStatus === 'На проверке' && <Button variant="outline" onClick={() => change(item => {
            item.metricsStatus = 'Проверено'
          })}>Подтвердить замер в демо</Button>}
          {measured && <p>Публичными станут название показателя, единица, исходное и итоговое значения. Документы останутся закрытыми.</p>}
          {measured && project.terms.nda !== 'yes' && project.metrics?.nda !== 'yes' && <div className={ui.actions}>
            <Button variant="outline" onClick={() => change(item => { item.published = !item.published })}>
              {project.published ? 'Снять замеры с публикации' : 'Опубликовать замеры'}
            </Button><Action to="provider-public">Посмотреть репутацию</Action>
          </div>}
        </Card>
      </>)
    }
  }
}

