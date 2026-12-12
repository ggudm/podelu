// @role заказчик, исполнитель
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useNavigate, useScreenPath } from '@/shared/routing/navigation'
import type { Order } from '@/entities/order'
import { useDemo } from '@/entities/session'
import { field, Form, str } from '@/shared/ui/form'
import { Action, Frame } from '@/shared/ui/flow'

export function PhoneAuth({role, stage, responseOrder}: {
  role: 'client' | 'provider'
  stage: 'phone' | 'code' | 'register'
  responseOrder?: Order
}) {
  const {state, update} = useDemo()
  const navigate = useNavigate()
  const provider = role === 'provider'
  const path = useScreenPath()
  const router = useRouter()
  const order = provider ? responseOrder : undefined
  const authPath = (step: 'provider-login' | 'provider-code' | 'provider-register') =>
    path(step) + (order ? '?respond=' + encodeURIComponent(order.id) : '')
  const login = provider ? <Link className="secondary" href={authPath('provider-login')}>Изменить номер</Link>
    : <Action to="client-login">Изменить номер</Action>
  if (stage === 'phone') return <Frame auth role={role} title={order ? 'Вход и регистрация' : 'Вход по телефону'} intro={order
    ? 'Для отклика на «' + order.title + '» подтвердите номер. Если вы впервые на платформе, поможем создать профиль.'
    : provider
    ? 'Демовход +7 900 000-00-01, 02 или 03. Другой номер открывает регистрацию.'
    : 'Демовход +7 900 000-00-00. Другой номер открывает регистрацию.'}>
    <Form fields={[field('phone', 'Номер телефона', {type: 'tel', required: true, autoComplete: 'tel', max: 24})]}
      label="Получить код" submit={v => {
        const digits = str(v, 'phone').replace(/\D/g, '')
        const phone = digits.length === 10 ? '7' + digits : /^[78]\d{10}$/.test(digits) ? '7' + digits.slice(1) : ''
        if (!phone) return 'Введите российский номер телефона из 10 или 11 цифр'
        update(draft => { draft.phone[role] = phone; delete draft.confirmed[role] })
        if (provider) router.push(authPath('provider-code'))
        else navigate('client-code')
      }} />
  </Frame>
  if (stage === 'code') return <Frame auth role={role} title="Подтвердите телефон" intro="Демокод 1234. SMS не отправляется.">
    <Form fields={[field('code', 'Код подтверждения', {required: true, type: 'otp', max: 4, autoComplete: 'one-time-code'})]}
      label="Подтвердить" submit={v => {
        const phone = state.phone[role]
        if (!phone) return 'Сначала укажите номер телефона'
        if (str(v, 'code') !== '1234') return {fields: {code: 'Код не совпал'}}
        const existingAccount = state.accounts[phone]
        const existing = provider ? Boolean(existingAccount) : Boolean(state.clients[phone])
        update(draft => {
          if (!existing) draft.confirmed[role] = phone
          else if (provider) { draft.active = phone; draft.orderId = order?.id; delete draft.editCase }
        })
        if (!existing && provider) router.push(authPath('provider-register'))
        else if (!existing) navigate('client-name')
        else if (!provider) navigate('client-company')
        else if (!existingAccount.company) navigate('provider-profile')
        else if (!order) navigate('provider-market')
        else navigate(existingAccount.verification === 'approved' ? 'provider-response' : 'provider-verification')
      }}>{login}</Form>
  </Frame>
  return <Frame auth role={role} title="Регистрация" intro="Введите имя после подтверждения телефона.">
    <Form fields={[field('name', 'ФИО', {required: true, autoComplete: 'name', max: 120}),
      ...(provider ? [field('email', 'Электронная почта', {type: 'email'}), field('consent', 'Согласен на обработку данных в деморежиме', {type: 'check', required: true})] : [])]}
      label="Продолжить" submit={v => {
        const phone = state.confirmed[role]
        if (!phone || (provider ? state.accounts[phone] : state.clients[phone])) return 'Подтвердите номер телефона повторно'
        const name = str(v, 'name')
        update(draft => {
          if (provider) {
            draft.accounts[phone] = {name, company: '', identity: phone, verification: 'none', profile: {email: str(v, 'email')},
              legal: {}, cases: [], responses: {}, threads: {}, projects: {}}
            draft.active = phone
            draft.orderId = order?.id
            delete draft.editCase
          } else draft.clients[phone] = name
          delete draft.confirmed[role]
        })
        navigate(provider ? 'provider-profile' : 'client-company')
      }}>{login}</Form>
  </Frame>
}

