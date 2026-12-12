// @role исполнитель
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Bookmark, ArrowLeftRight, Briefcase, FolderOpen, Images, MessageCircle, Settings, CircleUserRound } from '@/shared/ui/icons'
import { Frame as Workspace } from '@/shared/ui/flow'
import type { ReactNode } from 'react'
import { alerts, useDemo } from '@/entities/session'
import { useScreenPath } from '@/shared/routing/navigation'
import type { ScreenId } from '@/shared/routing/routes'
import { Card as Surface } from '@/shared/ui/kit'
import s from './cabinet.module.css'

const sections = [
  ['provider-market', 'Заказы', Briefcase], ['provider-chat', 'Сообщения', MessageCircle],
  ['provider-favorites', 'Избранное', Bookmark],
  ['provider-projects', 'Проекты', FolderOpen],
  ['provider-portfolio', 'Портфолио', Images], ['provider-settings', 'Настройки', Settings],
  ['home-client', 'Заказчикам', ArrowLeftRight],
] as const

export function Frame({title, intro, children}: {title: string; intro?: string; children: ReactNode}) {
  const path = useScreenPath()
  const current = usePathname()
  const {state} = useDemo()
  const unread = alerts(state,'contractor').filter(item => !item.read).length
  const navigation = sections.map(([id, label, Icon]) =>
    id === 'home-client' && state.showcaseProjects
      ? <a key={id} href={path('client-dashboard')+'?demo=1'}><Icon/>Демо заказчика</a> :
    <Link key={id} href={path(id)} aria-current={current === path(id) ? 'page' : undefined}>
      <Icon />{label}
    </Link>)
  const toolbar = <>
    <Link className={s.bell} aria-label="Открыть уведомления" href={path('provider-notifications')}
      aria-current={current === path('provider-notifications') ? 'page' : undefined}>
      <Bell size={21}/>{unread > 0 && <b>{unread}</b>}
    </Link>
    <Link aria-label="Профиль" href={path('provider-profile')}
      aria-current={current === path('provider-profile') ? 'page' : undefined}>
      <CircleUserRound size={24}/>
    </Link>
  </>
  return <Workspace role="provider" title={title} intro={intro} navigation={navigation} toolbar={toolbar}>
    <div className={s.stack}>{children}</div>
  </Workspace>
}

export function Action({to, primary, children}: {to: ScreenId; primary?: boolean; children: ReactNode}) {
  const path = useScreenPath()
  const current = usePathname()
  return <Link href={path(to)} aria-current={current === path(to) ? 'page' : undefined}
    className={primary ? s.mainLink : s.link}>{children}</Link>
}

export function Card({title, children}: {title?: string; children?: ReactNode}) {
  return <Surface className={s.panel}>{title && <h2>{title}</h2>}{children}</Surface>
}
