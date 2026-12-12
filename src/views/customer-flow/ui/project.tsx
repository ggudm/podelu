// @role заказчик
'use client'

import { useEffect, useRef, useState } from 'react'
import { Bookmark, ArrowRight, BadgeCheck, Bell, Check, FileText, X, ChevronDown } from '@/shared/ui/icons'
import { useDemo } from '@/entities/session'
import { Action } from '@/shared/ui/flow'
import { useNavigate } from '@/shared/routing/navigation'
import { approved, snapshot, text } from '../model/specification'
import { candidates, historyKey, list, send, terms, type Candidate } from '../model/project'
import { Catalog, Market } from './market'
import { offers, winner } from '../model/market'
import s from './project.module.css'

type Preview = {team: Candidate; caseIndex?: number}

function Profile({preview, close}: {preview: Preview; close: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(preview.caseIndex)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  const team = preview.team
  const entry = index === undefined ? undefined : team.entries[index]
  return <dialog ref={dialog} className={s.dialog} aria-labelledby="team-title" onCancel={close}>
    <div className={s.row}>
      <span className={s.verified}><BadgeCheck size={17}/> Компания проверена</span>
      <button aria-label="Закрыть" onClick={close}><X size={18}/></button>
    </div>
    <h2 id="team-title">{entry?.title ?? team.name}</h2>
    {entry ? <>
      <p>{team.name}</p><p>{entry.summary}</p>
      {entry.outcome && <strong>{entry.outcome}</strong>}
      {entry.demo && <p>Пример кейса и результата для демонстрации.</p>}
      <button onClick={() => setIndex(undefined)}>К профилю</button>
    </> : <>
      <p>{team.about}</p><p>{team.skills.join(' · ')}</p>
      <h3>Подтверждённые кейсы</h3>
      {team.entries.length ? team.entries.map((item,i) =>
        <button key={i} onClick={() => setIndex(i)}>{item.title}<ArrowRight size={16}/></button>) : <p>Пока нет открытых кейсов.</p>}
      {team.outcomes.map((result,i) => <p key={i}>{result}</p>)}
    </>}
    <button className={s.primary} onClick={close}>Вернуться к проекту</button>
  </dialog>
}

function TeamCard({team, checked, toggle, open}: {
  team: Candidate; checked: boolean; toggle: () => void; open: (value: Preview) => void
}) {
  const {state, update} = useDemo()
  const favorites = list(state.customer, 'favorites')
  const favorite = favorites.includes(team.id)
  const compatibility = Math.min(98, 72 + team.score * 3 + team.entries.length)
  return <article id={'team-' + team.id} className={s.team} data-selected={checked}>
    <div className={s.row}>
      <h3 id={'name-' + team.id}>{team.name}</h3>
      <div className={s.selection}>
        <button aria-label="В избранное" aria-describedby={'name-' + team.id} aria-pressed={favorite}
          onClick={() => update(d => {d.customer.favorites = favorite ? favorites.filter(id => id !== team.id) : [...favorites, team.id]})}>
          <Bookmark size={19} fill={favorite ? 'currentColor' : 'none'}/>
        </button>
        <label><input type="checkbox" aria-label={team.name} checked={checked} onChange={toggle}/>
          <span>{checked && <Check size={14}/>}</span>{checked ? 'Выбрано' : 'Выбрать'}</label>
      </div>
    </div>
    <div className={s.match}>
      <span className={s.verified}><BadgeCheck size={17}/>Компания проверена</span>
      <strong title="Демонстрационная оценка"><meter min={0} max={100} value={compatibility} aria-label="Совместимость"/>Совместимость {compatibility}%</strong>
    </div>
    <p>{team.about}</p>
    {offers[team.id] && <small>{[offers[team.id].industry,offers[team.id].kind,offers[team.id].technology].join(' · ')}</small>}
    <div className={s.tags}>{team.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
    <div className={s.reason}>
      <strong>Почему рекомендуем</strong>
      {team.reasons.map(reason => <p key={reason}>{reason}</p>)}
    </div>
    {team.featured && <div>
      <button className={s.link} onClick={() => open({team,caseIndex:team.entries.indexOf(team.featured!)})}>
        {team.featured.title}<ArrowRight size={16}/>
      </button>
      {team.featured.outcome && <p>{team.featured.outcome}</p>}
    </div>}
    <div className={s.stats}>
      <span>Профессиональный опыт<b>Подтверждено кейсов · {team.entries.length}</b></span>
      <span>Надёжность по сделкам<b>{team.outcomes.length ? 'Открытых результатов · ' + team.outcomes.length : 'Пока нет данных'}</b></span>
    </div>
    <button onClick={() => open({team})}>Открыть профиль</button>
  </article>
}

function DeliveryStatus() {
  const {state, update} = useDemo()
  const c = state.customer
  const invites = state.invites.filter(item => item.id === c.draftId)
  // Keep the statuses actually observed by this browser. Provider events live in the other flow.
  useEffect(() => {
    const changes = state.invites.filter(i => i.id === c.draftId && list(c,historyKey(i.recipient)).at(-1) !== i.status)
    if (!changes.length) return
    update(draft => {
      for (const item of changes) {
        const key = historyKey(item.recipient)
        const previous = list(draft.customer,key)
        if (previous.at(-1) !== item.status) draft.customer[key] = [...previous,item.status]
      }
    })
  }, [state.invites,c,update])
  if (!invites.length) return null
  return <section className={s.panel}>
    <h2>Отправленные предложения</h2>
    {invites.map(item => {
      const id = item.recipient
      const name = text(c,'team:'+id) || Object.values(state.accounts).find(a => a.identity === id)?.company || 'Исполнитель'
      const unread = c['seen:'+id] !== item.status
      return <div key={id} className={s.sent}>
        <div className={s.row}><strong>{name}</strong>
          <span className={s.verified}><Check size={15}/><span>{item.status === 'Новое' ? 'Предложение отправлено' : item.status}</span></span>
        </div>
        {unread && <button className={s.link} onClick={() => update(draft => {
          draft.customer['seen:'+id] = item.status
        })}><Bell size={16}/>Новое событие · Отметить прочитанным</button>}
        <details><summary><ChevronDown size={16}/>История и отправленное ТЗ</summary>
          <ol>{list(c,historyKey(id)).map((status,i) => <li key={i}>{status}</li>)}</ol>
          <p>{item.spec}</p>{item.notes && <p>{item.notes}</p>}
        </details>
      </div>
    })}
  </section>
}

export function CustomerProject({screen}: {screen: string}) {
  const {state,update} = useDemo()
  const navigate = useNavigate()
  const [preview,open] = useState<Preview>()
  const c = state.customer
  const dashboard = screen === 'client-dashboard'
  const exchange = screen === 'client-exchange'
  const teams = candidates(state)
  const sent = state.invites.filter(i => i.id === c.draftId).map(i => i.recipient)
  const available = teams.filter(team => !sent.includes(team.id))
  const picked = list(c,'picked').filter(id => !sent.includes(id))
  const failed = list(c,'failed').filter(id => picked.includes(id))
  const {price,time} = terms(c)
  const patch = (values: typeof c) => update(draft => { Object.assign(draft.customer,values) })
  const name = (id:string) => teams.find(team => team.id === id)?.name || text(c,'team:'+id) || 'Недоступная команда'
  const directory = <Catalog teams={teams}>{team =>
    <article key={team.id} className={s.team}>
      <div className={s.row}><h3>{team.name}</h3><button onClick={() => open({team})}>Открыть профиль</button></div>
      <p>{team.about}</p>
      <div className={s.tags}>{team.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
    </article>}
  </Catalog>
  if (!approved(c)) return <div className={s.root}>
    <section className={s.panel}>
      <h2>Сначала утвердите актуальную версию ТЗ</h2>
      {c.draftId ? <Action primary to={c.confirmed ? 'client-spec' : 'client-review'}>{c.confirmed ? 'Проверить ТЗ' : 'К диагностике'}</Action>
        : <Action primary to="home-client">Описать задачу</Action>}
    </section><DeliveryStatus/>
    {!exchange && !dashboard && <>
      <h2>Каталог подрядчиков</h2>
      {teams.length ? directory : <p>Проверенных команд пока нет</p>}
      {preview && <Profile preview={preview} close={() => open(undefined)}/>}
    </>}
  </div>
  return <div className={s.root}>
    <section className={s.hero}>
      <span><FileText size={17}/>ТЗ №{c.version || '1'}</span>
      <div>{price} · {time}</div>
      <details><summary><ChevronDown size={16}/>Посмотреть задание</summary><p>{snapshot(c)}</p>{c.notes && <p>Примечания — {c.notes}</p>}</details>
    </section>
    {(exchange || dashboard || winner(c)) && <Market teams={teams} overview={!exchange}
      open={team => open({team,caseIndex:team.featured ? team.entries.indexOf(team.featured) : undefined})}/>}
    {dashboard ? <>
      <div className={s.row}>
        <h2>Приглашено команд · {sent.length}</h2>
        <Action to="client-exchange" primary>Открыть биржу</Action>
      </div>
      <DeliveryStatus/>
      <Action to="client-match">К рекомендациям</Action>
    </> : winner(c) ? <>
      <DeliveryStatus/>
      <Action to="client-dashboard">Главная заказчика</Action>
    </> : <div className={s.columns}>
      <div className={s.stack}>
        {exchange && <DeliveryStatus/>}
        {available.length > 0 ? <>
          <h2>{exchange ? 'Ещё команды' : 'По релевантности задаче'}</h2>
          <Catalog teams={available}>{team => <TeamCard key={team.id} team={team} open={open} checked={picked.includes(team.id)}
            toggle={() => patch({['team:'+team.id]:team.name, failed:failed.filter(id => id !== team.id), picked:picked.includes(team.id) ?
              picked.filter(id => id !== team.id) : [...picked,team.id]})}/>}</Catalog>
        </> : <section className={s.panel}>
          <h2>{sent.length ? 'Все доступные команды приглашены' : 'Проверенных команд пока нет'}</h2>
          <Action to="client-review">Вернуться к требованиям</Action>
        </section>}
      </div>
      <aside className={s.panel}>
        <h2>Выбрано · {picked.length}</h2>
        {picked.map(id => <div key={id} className={s.row}><span>{name(id)}</span>
          <button aria-label={'Убрать ' + name(id)} onClick={() => patch({picked:picked.filter(key => key !== id),failed:failed.filter(key => key !== id)})}><X size={16}/></button>
        </div>)}
        {!picked.length && <p>Выберите одну или несколько команд. Каждая получит отдельное предложение.</p>}
        {exchange ? <>
          <label>Сопроводительное письмо
            <textarea maxLength={2000} placeholder="Необязательно" value={text(c,'letter')} onChange={event => patch({letter:event.target.value})}/>
          </label>
          <p>Отправим ТЗ, примечания и желаемые условия только выбранным командам.</p>
          {failed.length > 0 && <div role="alert">
            Не доставлено · {failed.map(name).join(', ')}. Проверьте доступность команды.
            <button onClick={() => update(draft => send(draft,failed))}>Повторить для недоставленных</button>
          </div>}
          <button className={s.primary} disabled={!picked.length} onClick={() => update(draft => send(draft,picked))}>Отправить предложение</button>
          <Action to="client-dashboard">Главная заказчика</Action>
        </> : <button className={s.primary} onClick={() => navigate('client-exchange')}>Продолжить на бирже<ArrowRight size={17}/></button>}
        <small>Демоданные. Результаты примеров не являются оценкой реальных компаний.</small>
      </aside>
    </div>}
    {preview && <Profile preview={preview} close={() => open(undefined)}/>}
  </div>
}
