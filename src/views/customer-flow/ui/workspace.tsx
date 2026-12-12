// @role заказчик
'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { Briefcase, ArrowLeftRight, Bell, Bookmark, Building2, CircleUserRound, FolderOpen, MessageCircle, Plus, Settings, X } from '@/shared/ui/icons'
import { useNavigate, useScreenPath } from '@/shared/routing/navigation'
import { Frame } from '@/shared/ui/flow'
import { Conversation } from './market'
import { mayDiscuss, showcaseClient, useDemo } from '@/entities/session'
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
  const navigate = useNavigate()
  const projects = state.phone.client === showcaseClient ? state.showcaseProjects : undefined
  const [panel,show] = useState('')
  const c = state.customer
  const project = text(c,'draftId')
  const teams = candidates(state)
  const saved = teams.filter(t => list(c,'favorites').includes(t.id))
  const sent = state.invites.filter(i => i.id === project)
  const unread = sent.filter(i => i.status !== c['seen:'+i.recipient])
  const messages = Object.values(state.accounts).filter(a => mayDiscuss(state,a,project) && a.threads[project])
  function selectProject(id:string) {
    update(draft => {
      const entry = draft.showcaseProjects?.[id]
      if (!entry) return
      draft.customer = entry.customer
      draft.publication = entry.publication
      draft.orderId = id
    })
    show('')
    navigate('client-dashboard')
  }
  const navigation = <>
    <Link href={path('home-client') + '#request'}><Plus/>Новый проект</Link>
    {projects ? <button onClick={() => show('Мои проекты')}><FolderOpen/>Мои проекты · {Object.keys(projects).length}</button>
      : <Link href={path('client-dashboard')} aria-current={screen === 'client-dashboard' ? 'page' : undefined}><FolderOpen/>Мои проекты</Link>}
    <Link href={path('client-match')} aria-current={screen === 'client-match' ? 'page' : undefined}><Building2/>Подрядчики</Link>
    <Link href={path('client-exchange')} aria-current={screen === 'client-exchange' ? 'page' : undefined}><Briefcase/>Биржа</Link>
    <button onClick={() => show('Сообщения')}><MessageCircle/>Сообщения</button>
    <button onClick={() => show('Избранное')}><Bookmark/>Избранное{saved.length ? ' · ' + saved.length : ''}</button>
    {state.showcaseProjects ? <a href={path('provider-portfolio')+'?demo=1'}><ArrowLeftRight/>Демо исполнителя</a>
      : <Link href={path('home-provider')}><ArrowLeftRight/>Исполнителям</Link>}
    <button onClick={() => show('Настройки')}><Settings/>Настройки</button>
  </>
  const toolbar = <>
    <button aria-label="Уведомления" onClick={() => show('Уведомления')}><Bell size={21}/>{c.muted !== 'yes' && unread.length > 0 && <b>{unread.length}</b>}</button>
    <button aria-label="Профиль" onClick={() => show('Профиль')}><CircleUserRound size={24}/></button>
  </>
  const exchange = screen === 'client-exchange'
  const projectPage = !exchange && tabs.some(([id]) => id === screen) && !!project
  const heading = projectPage && screen !== 'client-spec' ? (text(c,'problem') || text(c,'goal') || title) : title
  const trail = projectPage && <div className={s.trail}>
    {projects ? <button className={s.projectPicker} onClick={() => show('Мои проекты')}>Все заказы · {Object.keys(projects).length} ▾</button>
      : <Link href={path('client-dashboard')}>Мои проекты</Link>}<span>/</span>{tabs.find(([id]) => id === screen)?.[1]}
  </div>
  const tabsBar = projectPage && <nav className={s.tabs} aria-label="Разделы проекта">
    {tabs.map(([id,label]) => <Link href={path(id)} key={id} aria-current={id === screen ? 'page' : undefined}>{label}</Link>)}
  </nav>
  return <>
    <Frame role="client" barTitle={exchange} breadcrumb={trail} title={heading.length > 95 ? heading.slice(0,92) + '…' : heading} intro={intro || (heading !== title ? title : undefined)} navigation={navigation} toolbar={toolbar} tabs={tabsBar}><div key={project} style={{display:'contents'}}>{children}</div></Frame>
    <Dialog.Root open={!!panel} onOpenChange={open => {if (!open) show('')}}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay}/>
        <Dialog.Content className={s.modal} aria-describedby={undefined}>
          <Dialog.Close aria-label="Закрыть"><X/></Dialog.Close>
          <Dialog.Title>{panel}</Dialog.Title>
          {panel === 'Мои проекты' && projects && <div className={s.orders}>
            {Object.entries(projects).map(([id,{customer}]) => {
              const selected = state.selections?.[id]
              const team = Object.values(state.accounts).find(a => a.identity === selected)
              const invite = state.invites.find(i => i.id === id)
              const status = team?.projects[id]?.status || (selected ? 'Исполнитель выбран' :
                invite?.status || (customer.publishedAt ? 'На бирже' : customer.approval ? 'Подбор исполнителя' : 'Черновик'))
              return <button key={id} aria-current={id === project ? 'true' : undefined} onClick={() => selectProject(id)}>
                <strong>{text(customer,'problem') || 'Новый проект'}</strong>
                <span>{status}{customer.priceMax && ' · '+Number(customer.priceMax).toLocaleString('ru-RU')+' ₽'}</span>
              </button>
            })}
          </div>}
          {panel === 'Настройки' && <label><input type="checkbox" checked={c.muted !== 'yes'} onChange={e => {
            const muted = !e.target.checked
            update(d => { d.customer.muted = muted ? 'yes' : 'no' })
          }}/> Показывать счётчик уведомлений проекта</label>}
          {state.showcaseProjects && (panel === 'Профиль' || panel === 'Настройки') &&
            <a href={path('client-dashboard')+'?demo=0'}>Выйти из деморежима</a>}
          {panel === 'Профиль' && <><strong>{state.clients[state.phone.client || ''] || 'Заказчик'}</strong><p>{c.company || 'Компания не указана'}</p><Link href={path('client-review')} onClick={() => show('')}>Профиль бизнеса</Link></>}
          {panel === 'Сообщения' && (messages.length ? messages.map(a => <section key={a.identity}><strong>{a.company}</strong><Conversation identity={a.identity}/></section>) : <p>По этому проекту пока нет сообщений.</p>)}
          {panel === 'Избранное' && (saved.length ? saved.map(t => <section key={t.id}><strong>{t.name}</strong><p>{t.about}</p>{sent.some(i => i.recipient === t.id) ? <Link onClick={() => show('')} href={path('client-exchange') + '#sent'}>К предложениям</Link> : <Link onClick={() => show('')} href={path('client-match') + '#team-' + encodeURIComponent(t.id)}>К карточке</Link>}</section>) : <p>Нажмите на закладку в карточке подрядчика.</p>)}
          {panel === 'Уведомления' && (sent.length ? sent.map(i => <p key={i.recipient}>{c['team:'+i.recipient] || 'Команда'} · {i.status}</p>) : <p>Предложения ещё не отправлены.</p>)}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </>
}
