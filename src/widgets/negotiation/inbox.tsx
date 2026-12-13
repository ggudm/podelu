// @role заказчик, исполнитель
'use client'

import { EmptyState } from '@/shared/ui/illustration'
import { SelectField } from '@/shared/ui/select-field'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { alerts, conversations, focusProject, markRead, mayDiscuss, useDemo, type InboxSide, type AlertItem } from '@/entities/session'
import { providerMarketOrders } from '@/entities/order'
import { useScreenPath } from '@/shared/routing/navigation'
import { BadgeCheck, Briefcase, Check, FileText, FolderOpen, MessageCircle, Search } from '@/shared/ui/icons'
import { Button } from '@/shared/ui/kit'
import { Chat, ReplyHistory } from './negotiation'
import s from './inbox.module.css'

const eventIcons = {
  chat: MessageCircle, invite: Briefcase, reply: MessageCircle, project: FolderOpen,
  verification: BadgeCheck, case: FileText, result: BadgeCheck,
}

function query(peer:string,id:string) {
  return '?'+new URLSearchParams({peer,order:id}).toString()
}
function messageTime(at:string) {
  const date = new Date(at)
  if (!Number.isFinite(date.getTime())) return ''
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
    : date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})
}

function avatar(name:string) {
  return <span className={s.avatar} aria-hidden>{name.replace(/^(ООО|ИП|Студия|Группа|Бюро)\s+/, '').replace(/[«»"]/g,'').slice(0,2).toUpperCase()}</span>
}

export function Inbox({side}:{side:InboxSide}) {
  return <Suspense fallback={<p>Загружаем диалоги…</p>}><Threads side={side}/></Suspense>
}

function Threads({side}:{side:InboxSide}) {
  const {state,update} = useDemo()
  const path = useScreenPath()
  const router = useRouter()
  const params = useSearchParams()
  const [search,setSearch] = useState('')
  const [showContacts,setContacts] = useState(false)
  const customer = side === 'customer'
  const base = path(customer ? 'client-chat' : 'provider-chat')
  const rows = conversations(state,side)
  const wanted = params.get('order') || (customer ? state.customer.draftId : state.orderId)
  const requested = params.get('peer')
  const active = rows.find(r => r.id === wanted && (!requested || r.peer === requested)) ?? (requested ? undefined : rows[0])
  const unread = alerts(state,side).filter(item => item.kind === 'chat' && !item.read)
  const opened = unread.find(item => item.peer === active?.peer && item.id === active?.id)
  useEffect(() => {
    if (opened) update(draft => markRead(draft,side,[opened]))
  },[opened,side,update])
  if (!active && requested) return <section className={s.empty}><h2>Переписка недоступна</h2>
    <Link href={base}>Все диалоги</Link></section>
  if (!active) return <EmptyState subject="chat" title="Пока нет переписок">
    <p>{customer ? 'Диалоги появятся, когда команды ответят на предложение.' : 'Откройте заказ и уточните детали у заказчика.'}</p>
    <Link href={path(customer ? 'client-exchange' : 'provider-market')}>Перейти на биржу</Link></EmptyState>
  const {id,team,peer,name} = active
  const projects = rows.filter(r => r.peer === peer)
  const matches = rows.filter(r => [r.name,r.title,customer ? r.team.name : ''].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  const unreadPeers = new Set(unread.map(item => item.peer))
  const contacts = matches.filter((row,i) => matches.findIndex(r => r.peer === row.peer) === i)
    .map(row => row.peer === peer && !search.trim() ? active : row)
  const sample = providerMarketOrders.some(o => o.id === id)
  const writable = customer || sample || mayDiscuss(state,team,id)
  const start = sample || state.selections?.[id] === team.identity || !!team.projects[id]
  const response = team.responses[id]
  const offer = !response || response.status === 'Отозван'
  const target = customer ? 'client-exchange' : !writable ? 'provider-order' : start ? 'provider-deal' : offer ? 'provider-response' : 'provider-order'
  function focus() {
    update(d => {if (customer) focusProject(d,id); else d.orderId = id})
  }
  return <div className={s.inbox} data-contacts={showContacts}>
    <button className={s.conversations} aria-expanded={showContacts} onClick={() => setContacts(!showContacts)}>
      <MessageCircle size={18}/>{showContacts ? 'Вернуться к переписке' : 'Все диалоги · '+new Set(rows.map(row => row.peer)).size}
    </button>
    <nav className={s.contacts} aria-label="Собеседники">
      <label className={s.search}><Search size={18}/><input type="search" aria-label="Поиск собеседника или проекта"
        placeholder="Имя, компания или проект" value={search} onChange={e => setSearch(e.target.value)}/></label>
      <div className={s.people}>
        {contacts.map(row => <Link key={row.peer} className={s.person} aria-current={row.peer === peer ? 'true' : undefined}
          href={base+query(row.peer,row.id)} onClick={() => {setContacts(false);setSearch('')}} scroll={false}>
          {avatar(row.name)}<span title={row.title}><span className={s.contactTitle}>
            {unreadPeers.has(row.peer) && <span className={s.unread} role="img" aria-label="Новые сообщения"/>}
            <strong>{row.name}</strong>
            {row.at && <time dateTime={row.at}>{messageTime(row.at)}</time>}
          </span><small>{row.preview || row.title}</small></span>
        </Link>)}
        {!contacts.length && <p>Собеседники не найдены</p>}
      </div>
    </nav>
    <section className={s.thread}>
      <header className={s.head}>{avatar(name)}<div><h2>{name}</h2>
        <small>{customer ? team.name : 'Заказчик'}</small></div>
        <Link className={s.action} href={path(target)+(customer ? '#replies' : '')} onClick={focus}>
          {customer ? 'К проекту' : writable && start ? 'Согласовать формат сделки' : writable && offer ? 'Предложить условия' : 'К заказу'}
        </Link>
      {projects.length > 1 ? <label className={s.choose}>Проект
        <SelectField value={id} onChange={e => router.push(base+query(peer,e.target.value),{scroll:false})}>
          {projects.map(row => <option value={row.id} key={row.id}>{row.title}</option>)}
        </SelectField></label> : <strong className={s.chatTitle}>{active.title}</strong>}
      </header>
      {response && <ReplyHistory key={id} reply={response}/>}
      {!writable && <p>Обсуждение закрыто. История доступна для чтения.</p>}
      <Chat key={JSON.stringify([team.identity,id])} side={side} team={team} id={id} peerName={name}/>
    </section>
  </div>
}

function EventIcon({kind}:{kind:AlertItem['kind']}) {
  const Icon = eventIcons[kind]
  return <Icon size={19}/>
}

export function Notifications({side}:{side:InboxSide}) {
  const {state,update} = useDemo()
  const path = useScreenPath()
  const [onlyNew,filter] = useState(false)
  const customer = side === 'customer'
  const all = alerts(state,side)
  const unread = all.filter(item => !item.read)
  const list = onlyNew ? unread : all
  function href(item:AlertItem) {
    if (item.kind === 'result') return path(customer ? 'client-dashboard' : 'provider-results')
    if (item.kind === 'chat') return path(customer ? 'client-chat' : 'provider-chat')+query(item.peer || '',item.id)
    if (customer) return path('client-exchange')+(item.kind === 'invite' ? '#sent' : '#replies')
    if (item.kind === 'verification') return path('provider-verification')
    if (item.kind === 'case') return path('provider-portfolio')
    return path(item.kind === 'project' ? 'provider-deal' : 'provider-order')
  }
  return <section className={s.feed}>
    <div className={s.filters}>
      <button aria-pressed={!onlyNew} onClick={() => filter(false)}>Все · {all.length}</button>
      <button aria-pressed={onlyNew} onClick={() => filter(true)}>Непрочитанные · {unread.length}</button>
      {!!unread.length && <Button variant="ghost" onClick={() => update(d => markRead(d,side,unread))}>Прочитать все</Button>}
    </div>
    {!list.length && <EmptyState subject="bell" title={onlyNew ? 'Всё прочитано' : 'Уведомлений пока нет'}>
      <p>Здесь появятся сообщения о новых ответах и изменениях в проектах.</p>
    </EmptyState>}
    {list.map(item => <article className={s.notice} data-unread={!item.read} key={item.key}>
      <Link href={href(item)} onClick={() => update(d => {
        markRead(d,side,[item])
        if (customer) focusProject(d,item.id)
        else if (item.id) d.orderId = item.id
      })}>
        <span className={s.avatar}><EventIcon kind={item.kind}/></span>
        <span><strong>{item.title}</strong><small>{item.detail}</small></span>
      </Link>
      {item.at && <time dateTime={item.at}>{new Date(item.at).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})}</time>}
      {!item.read && <button aria-label="Отметить прочитанным" title="Отметить прочитанным"
        onClick={() => update(d => markRead(d,side,[item]))}><Check size={18}/></button>}
    </article>)}
  </section>
}
