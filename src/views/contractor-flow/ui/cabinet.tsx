// @role исполнитель
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeftRight, Briefcase, FolderOpen, Images, MessageCircle, Settings, CircleUserRound } from '@/shared/ui/icons'
import { Frame as Workspace } from '@/shared/ui/flow'
import type { ReactNode } from 'react'
import { useScreenPath } from '@/shared/routing/navigation'
import type { ScreenId } from '@/shared/routing/routes'
import { Card as Surface } from '@/shared/ui/kit'
import s from './cabinet.module.css'

const sections = [
  ['provider-market', 'Заказы', Briefcase], ['provider-chat', 'Сообщения', MessageCircle],
  ['provider-projects', 'Проекты', FolderOpen], ['provider-profile', 'Профиль', CircleUserRound],
  ['provider-portfolio', 'Портфолио', Images], ['provider-settings', 'Настройки', Settings],
  ['home-client', 'Заказчикам', ArrowLeftRight],
] as const

export function Frame({title, intro, children}: {title: string; intro?: string; children: ReactNode}) {
  const path = useScreenPath()
  const current = usePathname()
  const navigation = sections.map(([id, label, Icon]) =>
    <Link key={id} href={path(id)} aria-current={current === path(id) ? 'page' : undefined}>
      <Icon />{label}
    </Link>)
  return <Workspace role="provider" title={title} intro={intro} navigation={navigation}
    titleInBar={current === path('provider-market')}>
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
