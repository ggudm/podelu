// @role заказчик
'use client'

import { SelectField } from '@/shared/ui/select-field'
import { EmptyState } from '@/shared/ui/illustration'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { Search, ArrowRight, Briefcase, ArrowLeftRight, Bell, Bookmark, Building2, CircleUserRound, FolderOpen, MessageCircle, Plus, Settings } from '@/shared/ui/icons'
import { useNavigate, useScreenPath } from '@/shared/routing/navigation'
import { Frame } from '@/shared/ui/flow'
import { Inbox, Notifications } from '@/widgets/negotiation'
import { alerts, showcaseClient, useDemo } from '@/entities/session'
import { candidates, list } from '../model/project'
import { text } from '../model/specification'
import s from './workspace.module.css'

const tabs = [
  ['client-dashboard','Обзор'], ['client-spec','ТЗ'], ['client-match','Подрядчики'], ['client-exchange','Предложения'],
] as const

export function Workspace({screen,title,intro,children}: {
  screen:string; title:string; intro?:string; children:ReactNode
}) {
  const {state,update} = useDemo()
  const path = useScreenPath()
  const projects = state.phone.client === showcaseClient ? state.showcaseProjects : undefined
  const c = state.customer
  const project = text(c,'draftId')
  const teams = candidates(state)
  const saved = teams.filter(t => list(c,'favorites').includes(t.id))
  const sent = state.invites.filter(i => i.id === project)
  const muted = state.customerAccounts?.[state.phone.client || '']?.muted ?? (c.muted === 'yes')
  const unread = alerts(state,'customer').filter(item => !item.read)
  const navigation = <>
    <Link href={path('home-client') + '#request'}><Plus/>Новый проект</Link>
    <Link href={path('client-projects')} aria-current={['client-projects','client-dashboard'].includes(screen) ? 'page' : undefined}><FolderOpen/>Мои проекты{projects && ' · '+Object.keys(projects).length}</Link>
    <Link href={path('client-match')} aria-current={screen === 'client-match' ? 'page' : undefined}><Building2/>Подрядчики</Link>
    <Link href={path('client-exchange')} aria-current={screen === 'client-exchange' ? 'page' : undefined}><Briefcase/>Биржа</Link>
    <Link href={path('client-chat')} aria-current={screen === 'client-chat' ? 'page' : undefined}><MessageCircle/>Сообщения</Link>
    <Link href={path('client-favorites')} aria-current={screen === 'client-favorites' ? 'page' : undefined}><Bookmark/>Избранное{saved.length ? ' · ' + saved.length : ''}</Link>
    <Link href={path('client-notifications')} aria-current={screen === 'client-notifications' ? 'page' : undefined}><Bell/>Уведомления</Link>
    {state.showcaseProjects ? <a href={path('provider-portfolio')+'?demo=1'}><ArrowLeftRight/>Демо исполнителя</a>
      : <Link href={path('home-provider')}><ArrowLeftRight/>Исполнителям</Link>}
    <Link href={path('client-settings')} aria-current={screen === 'client-settings' ? 'page' : undefined}><Settings/>Настройки</Link>
  </>
  const toolbar = <>
    <Link className={s.bell} aria-label="Открыть уведомления" href={path('client-notifications')}><Bell size={21}/>{!muted && unread.length > 0 && <b>{unread.length}</b>}</Link>
    <Link aria-label="Профиль" aria-current={screen === 'client-profile' ? 'page' : undefined} href={path('client-profile')}><CircleUserRound size={24}/></Link>
  </>
  const content = screen === 'client-projects' ? <Projects/> : screen === 'client-chat' ? <Inbox side="customer"/> :
    screen === 'client-notifications' ? <Notifications side="customer"/> :
    screen === 'client-favorites' ? <section className={s.saved}>
      {saved.length ? saved.map(t => {
        const invited = sent.some(i => i.recipient === t.id)
        return <article key={t.id}>
          <h2>{t.name}</h2>
          <p>{t.about}</p>
          <div>{t.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
          <footer>
            <Link href={invited ? path('client-exchange')+'#sent' : path('client-match')+'#team-'+encodeURIComponent(t.id)}>
              {invited ? 'К предложениям' : 'К карточке'}</Link>
            <button onClick={() => update(d => {
              d.customer.favorites = list(d.customer,'favorites').filter(id => id !== t.id)
            })}><Bookmark size={18}/>Убрать из избранного</button>
          </footer>
        </article>
      }) : <EmptyState subject="bookmark" title="Пока нет сохранённых команд"><p>Сохраняйте подрядчиков с подходящими кейсами, чтобы позже сравнить команды.</p>
        <Link href={path('client-match')}>Найти подрядчика</Link></EmptyState>}
    </section> : children
  const exchange = screen === 'client-exchange'
  const projectPage = !exchange && tabs.some(([id]) => id === screen) && !!project
  const heading = projectPage && screen === 'client-dashboard' ? (text(c,'problem') || text(c,'goal') || title) : title
  const trail = projectPage && <div className={s.trail}>
    <Link href={path('client-projects')}>Мои проекты</Link><span>/</span>{tabs.find(([id]) => id === screen)?.[1]}
  </div>
  const tabsBar = projectPage && <nav className={s.tabs} aria-label="Разделы проекта">
    {tabs.map(([id,label]) => <Link href={path(id)} key={id} aria-current={id === screen ? 'page' : undefined}>{label}</Link>)}
  </nav>
  return <>
    <Frame role="client" barTitle={exchange} breadcrumb={trail} title={heading.length > 95 ? heading.slice(0,92) + '…' : heading} intro={intro || (heading !== title ? title : undefined)} navigation={navigation} toolbar={toolbar} tabs={tabsBar}><div key={project} style={{display:'contents'}}>{content}</div></Frame>
  </>
}

function Projects() {
  const {state,update} = useDemo()
  const navigate = useNavigate()
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('')
  const current = text(state.customer,'draftId')
  const demo = state.phone.client === showcaseClient && state.showcaseProjects
  const entries = demo ? Object.entries(demo) : current ? [[current,{customer:state.customer}] as const] : []
  const rows = entries.map(([id,entry]) => {
    const customer = id === current ? state.customer : entry.customer
    const selected = state.selections?.[id]
    const team = Object.values(state.accounts).find(a => a.identity === selected)
    const invite = state.invites.find(i => i.id === id)
    const status = team?.projects[id]?.status || (selected ? 'Исполнитель выбран' :
      invite?.status || (customer.publishedAt ? 'На бирже' : customer.approval ? 'Подбор исполнителя' : 'Черновик'))
    const title = text(customer,'problem') || text(customer,'goal') || 'Новый проект'
    const budget = Number(customer.priceMax)
    return {id,title,status,budget}
  })
  const shown = rows.filter(row => (!filter || row.status === filter) &&
    row.title.toLowerCase().includes(search.trim().toLowerCase()))
  function open(id:string) {
    if (demo && id !== current) update(draft => {
      const entry = draft.showcaseProjects?.[id]
      if (!entry) return
      draft.customer = entry.customer
      draft.publication = entry.publication
      draft.orderId = id
    })
    navigate('client-dashboard')
  }
  if (!rows.length) return <EmptyState subject="folder" title="Пока нет проектов"><p>Опишите, что отнимает время у вашей команды. Поможем составить задание и найти исполнителя.</p>
    <button className="primary" onClick={() => navigate('home-client')}>Создать проект <ArrowRight/></button></EmptyState>
  return <section className={s.orders} aria-label="Список проектов">
    <div className={s.tools}>
      <label><Search/><input type="search" aria-label="Поиск проектов" placeholder="Поиск по названию" value={search} onChange={e => setSearch(e.target.value)}/></label>
      <SelectField aria-label="Статус проекта" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">Все статусы</option>
        {[...new Set(rows.map(row => row.status))].map(status => <option key={status}>{status}</option>)}
      </SelectField>
    </div>
    <div className={s.columns}><span>Проект</span><span>Статус</span><span>Бюджет</span></div>
    {shown.map(row => <button key={row.id} onClick={() => open(row.id)}>
      <strong>{row.title}</strong><span>{row.status}</span>
      <b>{row.budget ? row.budget.toLocaleString('ru-RU')+' ₽' : 'По договорённости'}</b><ArrowRight/>
    </button>)}
    {!shown.length && <EmptyState subject="search" title="По этим условиям проектов нет"><button className="secondary" onClick={() => {setFilter('');setSearch('')}}>Сбросить фильтры</button></EmptyState>}
  </section>
}
