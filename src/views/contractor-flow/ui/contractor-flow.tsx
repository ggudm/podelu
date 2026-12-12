// @role исполнитель
'use client'

import { useDemo } from '@/entities/session'
import { Action, Frame } from '@/shared/ui/flow'
import { PhoneAuth } from '@/features/phone-auth'
import { Landing } from '@/widgets/landing'
import { Portfolio } from './portfolio'
import { OrderFlow } from './order-flow'

const profileScreens = ['provider-profile', 'provider-settings', 'provider-verification', 'provider-portfolio', 'provider-public', 'provider-case']

export function ContractorFlow({screen}: {screen: string}) {
  const {account} = useDemo()
  if (screen === 'home-provider') return <Landing role="provider">
    {!account ? <Action primary to="provider-login">Получать заказы</Action>
      : account.company ? <Action primary to="provider-market">Перейти к заказам</Action>
      : <Action primary to="provider-profile">Продолжить заполнение профиля</Action>}
  </Landing>
  if (screen === 'provider-login') return <PhoneAuth role="provider" stage="phone" />
  if (screen === 'provider-code') return <PhoneAuth role="provider" stage="code" />
  if (screen === 'provider-register') return <PhoneAuth role="provider" stage="register" />
  if (profileScreens.includes(screen)) {
    if (!account) return <Frame role="provider" title="Профиль исполнителя"><Action primary to="provider-login">Войти по телефону</Action></Frame>
    return <Portfolio key={account.identity + screen} screen={screen} account={account} />
  }
  return <OrderFlow screen={screen} />
}

