'use client'

import { useScreenPath } from '@/shared/routing/navigation'
import type { ScreenId } from '@/shared/routing/routes'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

export function Action({ to, children, primary = false }: { to: ScreenId; children: ReactNode; primary?: boolean }) {
  const path = useScreenPath()
  return <Link href={path(to)} className={primary ? 'primary' : 'secondary'}>{children}</Link>
}
export function Frame({ role, title, intro, children, hero }: {
  role: 'client' | 'provider'; title: string; intro?: string; children: ReactNode; hero?: boolean
}) {
  const path = useScreenPath()
  return <>
    <header className="next-app-nav">
      <Link href={path(role === 'client' ? 'home-client' : 'home-provider')}><Image src="/assets/brand.png" width={112} height={37} alt="ПоДелу" /></Link>
      <nav aria-label="Разделы продукта">
        {role === 'client' ? <>
          <Action to="client-exchange">Биржа</Action><Action to="client-dashboard">Кабинет</Action><Action to="home-provider">Исполнителям</Action>
        </> : <>
          <Action to="provider-market">Заказы</Action><Action to="provider-chat">Сообщения</Action><Action to="provider-projects">Проекты</Action>
          <Action to="provider-portfolio">Портфолио</Action><Action to="provider-settings">Настройки</Action><Action to="home-client">Заказчикам</Action>
        </>}
      </nav>
    </header>
    <section className="next-body">
      <div className={hero ? 'next-hero' : ''}><h1>{title}</h1>{intro && <p className="next-intro">{intro}</p>}</div>
      <div className="next-stack">{children}</div>
    </section>
  </>
}
export function Card({ title, children }: { title?: string; children?: ReactNode }) {
  return <section className="customer-card">{title && <h2>{title}</h2>}{children}</section>
}

