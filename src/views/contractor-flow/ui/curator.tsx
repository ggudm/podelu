// @role куратор
'use client'

import {useState} from 'react'
import {negotiating,threadOrder,useDemo} from '@/entities/session'
import {Work} from '@/widgets/agreement'
import {Frame} from '@/shared/ui/flow'
import {Card} from './cabinet'
import s from './verification.module.css'

export function Curator() {
  const {state} = useDemo()
  const [key,select] = useState('')
  const entries = Object.values(state.accounts).flatMap(team => Object.entries(team.projects).flatMap(([id,p]) => {
    if (p.kind !== 'safe' || negotiating.includes(p.status)) return []
    const order = threadOrder(state,team,id)
    return [{team,id,p,key:JSON.stringify([team.identity,id]),title:order?.title || p.terms.scope,dispute:p.work?.request?.kind === 'dispute'}]
  })).sort((a,b) => Number(b.dispute)-Number(a.dispute))
  const active = entries.find(e => e.key === key) || entries[0]
  return <Frame role="provider" title="Куратор · безопасные сделки" navigation={<div className={s.queue}>
    <strong>Споры · {entries.filter(e => e.dispute).length}</strong>
    {entries.map(entry => <button className={s.team} key={entry.key} aria-pressed={active === entry}
      onClick={() => select(entry.key)}>{entry.title}<small>{entry.team.company} · {entry.dispute ? 'Спор' : entry.p.status}</small></button>)}
  </div>}>
    {active ? <>
      <Card title={active.title}><p>{active.team.company} · ТЗ №{active.p.terms.version}</p>
        <details><summary>Договорённости сторон</summary><p>{active.p.terms.scope}</p>
          <p>Изменения · {active.p.terms.changes}</p><p>Отмена · {active.p.terms.cancel}</p></details></Card>
      <Work team={active.team} id={active.id} role="curator"/>
    </> : <Card title="Нет безопасных сделок"/>}
  </Frame>
}
