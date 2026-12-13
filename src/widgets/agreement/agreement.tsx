// @role заказчик, исполнитель
'use client'

import { ChevronDown } from '@/shared/ui/icons'
import { useState } from 'react'
import { providerMarketOrders, type Order } from '@/entities/order'
import { applyAgreement, completeTerms, negotiating, partyName, revision, useDemo, type Account, type Decision, type Party, type Project, type Terms } from '@/entities/session'
import { Button } from '@/shared/ui/kit'
import { Editor, TermsView } from './terms'
import s from './agreement.module.css'

type Props = {team:Account;order:Order;side:Party;kind?:Project['kind']}

export function Agreement(props:Props) {
  const project = props.team.projects[props.order.id]
  const [sampleCustomer,setSampleCustomer] = useState(false)
  const sample = providerMarketOrders.some(item => item.id === props.order.id)
  const side = sample && sampleCustomer ? 'customer' : props.side
  return <div className={s.panel}>
    {sample && <div className={s.actions}><strong>Демозаказ · {partyName[side]}</strong>
      <Button variant="outline" onClick={() => setSampleCustomer(!sampleCustomer)}>
        {sampleCustomer ? 'Вернуться к исполнителю' : 'Открыть роль демозаказчика'}
      </Button></div>}
    <Panel key={[props.team.identity,props.order.id,revision(project),side].join(':')} {...props} side={side}/>
  </div>
}

function Panel({team,order,side,kind}:Props) {
  const {updateAgreement} = useDemo()
  const project = team.projects[order.id]
  const [choice,setChoice] = useState(kind)
  const [editing,setEditing] = useState(false)
  const [note,setNote] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const format = project?.kind ?? choice
  const safe = format === 'safe'
  const waiting = project?.status === 'Оффер отправлен'
  const author = project?.agreement?.proposer ?? 'contractor'
  const canAnswer = waiting && side !== author
  const canEdit = !project || (negotiating.includes(project.status) && (!waiting || canAnswer))
  const reply = team.responses[order.id]?.fields
  const defaults = project?.terms ?? {amount:reply?.amount || String(order.budget ?? ''),
    weeks:reply?.weeks || String(order.weeks ?? ''),scope:order.summary}
  async function act(action:Decision,terms?:Terms) {
    if (busy || !format) return
    if ((action === 'revise' || action === 'decline') && !note.trim()) return setError('Укажите причину решения')
    let ok = false
    setBusy(true)
    setError('')
    try {
      await updateAgreement(state => {
        ok = applyAgreement(state,team.identity,order,side,revision(project),format,action,terms,
          action === 'revise' || action === 'decline' ? note : '')
      })
      if (!ok) setError('Статус изменился. Сверьте последнюю версию перед ответом.')
    } catch {setError('Не удалось сохранить решение. Проверьте хранилище браузера.')}
    finally {setBusy(false)}
  }

  if (!format) return <>
    <h3>Предложить условия сделки</h3>
    <p>Во внешней сделке стороны сами проводят приёмку и расчёт. В безопасной сделке платформа фиксирует этапы, а куратор помогает согласовать изменения.</p>
    <div className={s.actions}>
      <Button onClick={() => setChoice('safe')}>Подготовить оффер</Button>
      <Button variant="outline" onClick={() => setChoice('external')}>Внешняя сделка</Button>
    </div>
  </>
  return <>
    <h3>{safe ? 'Безопасная сделка' : 'Внешняя сделка'} · ТЗ №{order.version || '1'}</h3>
    <p>{safe ? 'Куратор Елена помогает уточнить этапы и критерии приёмки. Резервирование и расчёты демонстрационные.'
      : 'Договор, приёмка и оплата проходят вне платформы. Сделка не влияет на транзакционную репутацию.'}</p>
    <details><summary><ChevronDown size={16}/>Содержание ТЗ</summary><p>{order.spec}</p></details>
    {project && <>
      <div className={s.status} role="status">
        <div className={s.summary}>
          <strong>{project.terms.amount ? Number(project.terms.amount).toLocaleString('ru-RU')+' ₽' : 'Цена не указана'}</strong>
          <strong>{project.terms.weeks ? project.terms.weeks+' нед.' : 'Срок не указан'}</strong>
          <strong>Версия {project.versions.length} · {project.status}</strong>
        </div>
        <span>Инициатор · {partyName[author]}</span>
        {project.agreement?.accepted && <span>Обе стороны подтвердили версию {project.agreement.accepted}</span>}
        {project.agreement?.note && <p>{project.agreement.note}</p>}
        {waiting && <p>{canAnswer ? 'Проверьте условия и ответьте на предложение.' : 'Ожидаем ответа второй стороны.'}</p>}
      </div>
      {!editing && <TermsView safe={safe} terms={project.terms}/>}
      {canAnswer && !editing && <>
        <label>Комментарий к изменению или отказу<textarea placeholder="Какие условия нужно пересмотреть?" value={note} onChange={e => {setNote(e.target.value);setError('')}}/></label>
        <div className={s.actions}>
          {!completeTerms(format,project.terms) && <p>В старой версии не хватает данных. Предложите полные условия или запросите изменения.</p>}
          <Button disabled={busy || !completeTerms(format,project.terms)} onClick={() => act('accept')}>{safe ? 'Подтвердить оффер' : 'Подтвердить договорённость'}</Button>
          <Button disabled={busy} variant="outline" onClick={() => act('revise')}>Запросить изменения</Button>
          <Button disabled={busy} variant="outline" onClick={() => act('decline')}>Отказаться</Button>
        </div>
      </>}
      {canEdit && !editing && <Button variant="outline" onClick={() => {setError('');setEditing(true)}}>
        {canAnswer ? 'Предложить встречные условия' : 'Подготовить новую версию'}
      </Button>}
      {!safe && project.status === 'Согласовано' && <Button disabled={busy} onClick={() => act('finish')}>Запросить завершение</Button>}
      {!safe && project.status === 'Ожидает завершения' && (project.agreement?.completionBy === side ?
        <p>Ожидаем подтверждения второй стороны.</p> : <Button disabled={busy} onClick={() => act('finish')}>Подтвердить завершение</Button>)}
      {safe && project.status === 'Ожидает резервирования' &&
        <Button disabled={busy} variant="outline" onClick={() => act('reopen')}>Пересогласовать условия</Button>}
      <details><summary><ChevronDown size={16}/>История условий · {project.versions.length}</summary>
        {project.versions.map((terms,i) => <details key={i}><summary><ChevronDown size={16}/>Версия {i+1} · {terms.author === 'customer' ? 'Заказчик' : 'Исполнитель'} · {terms.amount} ₽</summary>
          <TermsView terms={terms} safe={safe}/></details>)}
        <ol>{project.events.map((event,i) => <li key={i}>{event}</li>)}</ol>
      </details>
    </>}
    {canEdit && (!project || editing) && <Editor defaults={defaults} busy={busy} safe={safe}
      label={project ? 'Отправить новую версию' : safe ? 'Отправить оффер' : 'Отправить договорённость'}
      save={values => act('send',values)} cancel={project ? () => setEditing(false) : !kind ? () => setChoice(undefined) : undefined}/>}
    {error && <p role="alert">{error}</p>}
  </>
}
