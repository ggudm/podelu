// @role исполнитель
'use client'

import { useDemo } from '@/entities/session'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { providerMarketOrders } from '@/entities/order'
import { Action, Frame } from './cabinet'
import { PhoneAuth } from '@/features/phone-auth'
import { ContractorHome } from './home'
import styles from './cabinet.module.css'
import { Portfolio } from './portfolio'
import { OrderFlow } from './order-flow'

const profileScreens = ['provider-profile', 'provider-settings', 'provider-verification', 'provider-portfolio', 'provider-public', 'provider-case']

export function ContractorFlow({screen}: {screen: string}) {
  if (screen === 'home-provider') return <ContractorHome />
  if (['provider-login', 'provider-code', 'provider-register'].includes(screen)) {
    return <Suspense><ContractorAuth screen={screen} /></Suspense>
  }
  return <div className={styles.cabinet} data-pd-theme="light" data-screen={screen}>
    <CabinetScreen screen={screen} />
  </div>
}

function ContractorAuth({screen}: {screen: string}) {
  const params = useSearchParams()
  const order = providerMarketOrders.find(item => item.id === params.get('respond'))
  const stage = screen === 'provider-login' ? 'phone' : screen === 'provider-code' ? 'code' : 'register'
  return <PhoneAuth role="provider" stage={stage} responseOrder={order} />
}

function CabinetScreen({screen}: {screen: string}) {
  const {account} = useDemo()
  if (profileScreens.includes(screen)) {
    if (!account) return <Frame title="Профиль исполнителя"><Action primary to="provider-login">Войти по телефону</Action></Frame>
    return <Portfolio key={account.identity + screen} screen={screen} account={account} />
  }
  return <OrderFlow screen={screen} />
}

