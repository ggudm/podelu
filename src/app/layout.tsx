import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../../styles.css'
import '../../contractor.css'
import './next.css'
import './motion.css'
import '@/shared/ui/kit/tokens.css'

export const metadata: Metadata = {
  title: {default: 'ПоДелу', template: '%s · ПоДелу'},
  description: 'ИТ-проекты для бизнеса и заказы для исполнителей',
  icons: '/assets/mark.png',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>
}

