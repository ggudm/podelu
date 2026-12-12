// @role исполнитель
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useScreenPath } from '@/shared/routing/navigation'
import type { ScreenId } from '@/shared/routing/routes'
import { Card as Surface, Logo } from '@/shared/ui/kit'
import s from './cabinet.module.css'

const sections = [
  ['provider-market', 'Заказы'], ['provider-chat', 'Сообщения'],
  ['provider-projects', 'Проекты'], ['provider-profile', 'Профиль'],
  ['provider-portfolio', 'Портфолио'], ['provider-settings', 'Настройки'],
] as const

export function CabinetHeader({auth}: {auth: boolean}) {
  const path = useScreenPath()
  const current = usePathname()
  return <header className={s.header}>
    <Link href={path('home-provider')}><Logo /></Link>
    {auth ? <Link href={path('provider-market')}>Биржа заказов</Link> :
      <nav aria-label="Разделы продукта">
        {sections.map(([id, label]) => <Link key={id} href={path(id)}
          aria-current={current === path(id) ? 'page' : undefined}>{label}</Link>)}
      </nav>}
    <Link className={s.switchRole} href={path('home-client')}>Заказчикам <ArrowUpRight size={18}/></Link>
  </header>
}

export function Frame({title, intro, children}: {title: string; intro?: string; children: ReactNode}) {
  return <section className={s.body}>
    <h1>{title}</h1>
    {intro && <p className={s.intro}>{intro}</p>}
    <div className={s.stack}>{children}</div>
  </section>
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
