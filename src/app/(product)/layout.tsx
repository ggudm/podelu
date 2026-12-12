import type { ReactNode } from 'react'
import { Providers } from '../providers'

export default function Layout({ children }: { children: ReactNode }) {
  return <Providers mode="product"><div className="standalone">{children}</div></Providers>
}
