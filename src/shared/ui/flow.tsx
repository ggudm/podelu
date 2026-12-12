'use client'

import { useScreenPath } from '@/shared/routing/navigation'
import type { ScreenId } from '@/shared/routing/routes'
import Image from 'next/image'
import Link from 'next/link'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { PanelLeft, FolderOpen, Briefcase, MessageCircle, Settings, Images, ArrowLeftRight } from 'lucide-react'
import s from './workspace.module.css'

export function Action({ to, children, primary = false }: { to: ScreenId; children: ReactNode; primary?: boolean }) {
  const path = useScreenPath()
  return <Link href={path(to)} className={primary ? 'primary' : 'secondary'}>{children}</Link>
}
type Role = 'client' | 'provider'
const MenuContext = createContext<{
  compact: Record<Role, boolean>
  toggle: (role: Role) => void
} | null>(null)

export function MenuProvider({children}: {children: ReactNode}) {
  const [compact, setCompact] = useState({client:false, provider:false})
  function toggle(role: Role) {
    setCompact(current => ({...current, [role]: !current[role]}))
  }
  return <MenuContext.Provider value={{compact, toggle}}>{children}</MenuContext.Provider>
}

export function Frame({ role, title, intro, children, hero, auth, navigation, toolbar, tabs, breadcrumb, titleInBar }: {
  role: Role; title: string; intro?: string; children: ReactNode; hero?: boolean
  auth?: boolean; navigation?: ReactNode; toolbar?: ReactNode; tabs?: ReactNode; breadcrumb?: ReactNode; titleInBar?: boolean
}) {
  const path = useScreenPath()
  const menu = useContext(MenuContext)
  if (!menu) throw new Error('Frame requires MenuProvider')
  const collapsed = role === 'client' && menu.compact[role]
  const logo = <Link className={s.logo} href={path(role === 'client' ? 'home-client' : 'home-provider')}>
    <Image src="/podelu.svg" width={178} height={58} unoptimized alt="ПоДелу"/>
  </Link>
  const content = <section className="next-body">
    {breadcrumb}
    {!titleInBar && <div className={hero ? 'next-hero' : ''}><h1>{title}</h1>{intro && <p className="next-intro">{intro}</p>}</div>}
    {tabs}
    <div className="next-stack">{children}</div>
  </section>
  if (auth) return <div className={s.auth}>{logo}{content}</div>
  const toggleLabel = collapsed ? 'Развернуть меню' : 'Свернуть меню'
  return <div className={s.shell} data-compact={collapsed} data-role={role}>
    <header className={s.bar}>
      {role === 'client' && <button aria-expanded={!collapsed} aria-label={toggleLabel} title={toggleLabel}
        onClick={() => menu.toggle(role)}><PanelLeft size={21}/></button>}
      {logo}
      {titleInBar && <h1 className={s.barTitle}>{title}</h1>}
      <div className={s.tools}>{toolbar}</div>
    </header>
    <nav className={s.rail} aria-label="Разделы продукта">
      {navigation ?? <>
        <Link href={path('provider-market')}><Briefcase/>Заказы</Link>
        <Link href={path('provider-chat')}><MessageCircle/>Сообщения</Link>
        <Link href={path('provider-projects')}><FolderOpen/>Проекты</Link>
        <Link href={path('provider-portfolio')}><Images/>Портфолио</Link>
        <Link href={path('provider-settings')}><Settings/>Настройки</Link>
        <Link href={path('home-client')}><ArrowLeftRight/>Заказчикам</Link>
      </>}
    </nav>
    {content}
  </div>
}
export function Card({ title, children }: { title?: string; children?: ReactNode }) {
  return <section className="customer-card">{title && <h2>{title}</h2>}{children}</section>
}

