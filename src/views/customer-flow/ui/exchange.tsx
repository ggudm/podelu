// @role заказчик
'use client'

import { EmptyState } from '@/shared/ui/illustration'
import { useSyncExternalStore, type ReactNode } from 'react'
import { useDemo } from '@/entities/session'
import { Action } from '@/shared/ui/flow'
import { Bookmark, Check, X } from '@/shared/ui/icons'
import { approved, text } from '../model/specification'
import { offers, winner } from '../model/market'
import { list, send, type Candidate } from '../model/project'
import { Catalog, Market } from './market'
import s from './project.module.css'
import e from './exchange.module.css'

const sections = {catalog:'Каталог подрядчиков',sent:'Мои приглашения',replies:'Отклики'}
function subscribe(change:()=>void) {
  window.addEventListener('hashchange',change)
  return () => window.removeEventListener('hashchange',change)
}

export function Exchange({teams,delivery,open}:{
  teams:Candidate[]
  delivery:ReactNode
  open:(value:{team:Candidate;caseIndex?:number})=>void
}) {
  const {state,update} = useDemo()
  const c = state.customer
  const sent = state.invites.filter(i => i.id === c.draftId).map(i => i.recipient)
  const picked = list(c,'picked').filter(id => !sent.includes(id))
  const failed = list(c,'failed').filter(id => picked.includes(id))
  const favorites = list(c,'favorites')
  const hash = useSyncExternalStore(subscribe,()=>window.location.hash,()=>'')
  const chosen = winner(c)
  const active = hash === '#sent' ? 'sent' : hash === '#replies' || (!hash && chosen) ? 'replies' : 'catalog'
  const ready = approved(c)
  const name = (id:string) => teams.find(t => t.id === id)?.name || text(c,'team:'+id) || 'Недоступная команда'
  function toggle(id:string) {
    update(d => {
      d.customer['team:'+id] = name(id)
      d.customer.failed = failed.filter(key => key !== id)
      d.customer.picked = picked.includes(id) ? picked.filter(key => key !== id) : [...picked,id]
    })
  }
  function deliver(ids:string[]) {
    update(d => send(d,ids))
    window.location.hash = 'sent'
  }
  const draft = !ready ? <div className={e.box}>
    <strong>Сначала утвердите актуальную версию ТЗ</strong>
    {c.draftId ? <Action to={c.confirmed ? 'client-spec' : 'client-review'}>{c.confirmed ? 'Проверить ТЗ' : 'К диагностике'}</Action>
      : <Action to="home-client">Описать задачу</Action>}
  </div> : chosen ? <div className={e.box}>Исполнитель выбран · {text(c,'chosenName')}</div> :
    picked.length > 0 && <div className={e.box}>
      <strong>Выбрано · {picked.length}</strong>
      {picked.map(id => <div key={id} className={s.row}>{name(id)}
        <button aria-label={'Убрать ' + name(id)} onClick={() => toggle(id)}><X size={16}/></button>
      </div>)}
      <label>Сопроводительное письмо
        <textarea maxLength={2000} placeholder="Например, предложите удобное время для обсуждения проекта" value={text(c,'letter')}
          onChange={event => update(d => {d.customer.letter = event.target.value})}/>
      </label>
      <small>Каждая команда получит отдельное приглашение, ТЗ и примечания.</small>
      {!!failed.length && <div role="alert">Не доставлено · {failed.map(name).join(', ')}
        <button onClick={() => deliver(failed)}>Повторить для недоставленных</button>
      </div>}
      <button className={s.primary} onClick={() => deliver(picked)}>Отправить предложение</button>
    </div>
  return <div className={e.page}>
    <nav className={e.tabs} aria-label="Разделы биржи">
      {Object.entries(sections).map(([id,label]) =>
        <a key={id} href={'#'+id} aria-current={id === active ? 'page' : undefined}>{label}</a>)}
    </nav>
    {active === 'catalog' && <Catalog teams={teams} sidebar={<>{draft}</>}>{team => {
      const offer = offers[team.id]
      const quote = offer?.quote
      const selected = picked.includes(team.id)
      const saved = favorites.includes(team.id)
      return <article key={team.id} className={e.card} data-picked={selected}>
        <div className={s.row}>
          <h2>{team.name}</h2>
          <button className={e.save} aria-label={'В избранное · '+team.name} aria-pressed={saved}
            onClick={() => update(d => {d.customer.favorites = saved ? favorites.filter(id => id !== team.id) : [...favorites,team.id]})}>
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'}/>
          </button>
        </div>
        {!!team.directions.length && <div className={e.directions}>
          {team.directions.slice(0,3).map(item => <span key={item}>{item}</span>)}
          {team.directions.length > 3 && <button type="button" onClick={() => open({team})}
            aria-label={'Все направления · '+team.name}>+{team.directions.length-3}</button>}
        </div>}
        {team.about && <p>{team.about}</p>}
        <div className={e.actions}>
          <div>{quote ? <><strong>{quote.price.toLocaleString('ru-RU')} ₽</strong> {quote.weeks} нед.</> : 'По договорённости'}</div>
          {sent.includes(team.id) ? <span className={s.verified}><Check size={16}/>Приглашение отправлено</span> :
            ready && !chosen && <button className={s.primary} aria-pressed={selected} onClick={() => toggle(team.id)}>
              {selected ? <><Check size={16}/>Выбрано</> : 'Выбрать'}</button>}
          <button className={e.profile} onClick={() => open({team})}>Смотреть профиль</button>
        </div>
      </article>
    }}</Catalog>}
    {active === 'sent' && <div className={e.results}>
      {draft && <aside>{draft}</aside>}
      {sent.length ? delivery : <EmptyState subject="envelope" title="Приглашений пока нет"><p>Выберите команды из каталога и отправьте им техническое задание.</p><a href="#catalog">Выбрать подрядчиков</a></EmptyState>}
    </div>}
    {active === 'replies' && (ready ? <Market teams={teams} overview={false}
      open={team => open({team})}/> : draft)}
    <div className={e.links}>
      <Action to="client-dashboard">Главная заказчика</Action>
      {ready && <Action to="client-spec">ТЗ №{c.version || '1'}</Action>}
      {active === 'catalog' && <small>Ориентиры каталога · демоданные</small>}
    </div>
  </div>
}
