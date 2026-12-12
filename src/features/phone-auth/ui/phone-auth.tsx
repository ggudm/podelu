// @role заказчик, исполнитель
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { NavigationMode, useNavigate, useScreenPath } from '@/shared/routing/navigation'
import type { Order } from '@/entities/order'
import { useContext, useEffect, useState } from 'react'
import { clearDraft } from '@/shared/ui/use-draft'
import { issueCode, signIn } from '../model/challenge'
import s from './challenge.module.css'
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
  const mode = useContext(NavigationMode)
  const challenge = state.challenges?.[role]
  const verified = state.confirmed[role]
  const [now,tick] = useState(Date.now)
  const deadline = challenge?.expiresAt
  useEffect(() => {
    if (!deadline || stage !== 'code') return
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  },[stage,deadline])
  function finish() {
    if (!provider && state.pendingRequest) clearDraft(mode,'request')
  }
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
    {mode === 'product' && <a className="primary" href={path(provider ? 'provider-portfolio' : 'client-dashboard')+'?demo=1'}>
      {provider ? 'Войти в демо · 16 кейсов' : 'Войти в демо · 12 заказов'}
    </a>}
    <Form fields={[field('phone', 'Номер телефона', {type: 'tel', required: true, autoComplete: 'tel', max: 24})]}
      label="Получить код" submit={v => {
        const digits = str(v, 'phone').replace(/\D/g, '')
        const phone = digits.length === 10 ? '7' + digits : /^[78]\d{10}$/.test(digits) ? '7' + digits.slice(1) : ''
        if (!phone) return 'Введите российский номер телефона из 10 или 11 цифр'
        update(draft => issueCode(draft,role,phone))
        if (provider) router.push(authPath('provider-code'))
        else navigate('client-code')
      }}><Action to={provider ? 'home-provider' : 'home-client'}>{!provider && state.pendingRequest ? 'Вернуться к заявке' : 'На главную'}</Action></Form>
  </Frame>
  if (stage === 'code') {
    if (!challenge) return <Frame auth role={role} title={verified ? 'Телефон подтверждён' : 'Запросите код'}>
      {verified && order ? <Link className="primary" href={authPath('provider-register')}>Продолжить регистрацию</Link> : verified && <Action primary to={provider ? 'provider-register' : 'client-name'}>Продолжить регистрацию</Action>}
      {login}
    </Frame>
    const {phone,expiresAt,retryAt,code} = challenge
    const wait = Math.max(0,Math.ceil((retryAt-now)/1000))
    const expired = now >= expiresAt
    return <Frame auth role={role} title="Подтвердите телефон" intro={'Номер +' + phone + '. SMS в деморежиме не отправляется.'}>
      <div className={s.status}>
        <strong role="status">{expired ? 'Срок действия кода истёк' : 'Демокод ' + code + ' · действует 3 минуты'}</strong>
        <button type="button" disabled={!!wait} onClick={() => {
          tick(Date.now())
          update(draft => issueCode(draft,role,phone))
        }}>{wait ? 'Повторный запрос через ' + wait + ' с' : 'Получить новый код'}</button>
      </div>
      <Form key={expiresAt} fields={[field('code', 'Код подтверждения', {type:'otp',required:true,autoComplete:'one-time-code'})]}
        label="Подтвердить" submit={v => {
          if (Date.now() >= expiresAt) return 'Получите новый код'
          if (str(v,'code') !== code) return {fields:{code:'Код не совпал'}}
          if (!provider && challenge.request !== state.pendingRequest?.draftId) return 'Заявка сменилась. Запросите код заново.'
          const account = state.accounts[phone]
          const existing = provider ? !!account : !!state.clients[phone]
          update(draft => {
            if (existing) {
              signIn(draft,role,phone)
              if (order) draft.orderId = order.id
            }
            else {
              draft.confirmed[role] = phone
              delete draft.challenges?.[role]
            }
          })
          if (existing) finish()
          if (!existing && provider) router.push(authPath('provider-register'))
          else if (!existing) navigate('client-name')
          else if (!provider) navigate('client-company')
          else if (!account.company) navigate('provider-profile')
          else if (!order) navigate('provider-market')
          else navigate(account.verification === 'approved' ? 'provider-response' : 'provider-verification')
        }}>{login}</Form>
    </Frame>
  }
  if (!verified) return <Frame auth role={role} title="Сначала подтвердите телефон">{login}</Frame>
  return <Frame auth role={role} title="Регистрация" intro="Введите имя после подтверждения телефона.">
    <Form fields={[field('name', 'ФИО', {required: true, autoComplete: 'name', max: 120}),
      ...(provider ? [field('email', 'Электронная почта', {type: 'email'}), field('consent', 'Согласен на обработку данных в деморежиме', {type: 'check', required: true})] : [])]}
      label="Продолжить" submit={v => {
        const phone = state.confirmed[role]
        if (!phone || (provider ? state.accounts[phone] : state.clients[phone])) return 'Подтвердите номер телефона повторно'
        const name = str(v, 'name')
        update(draft => {
          if (provider) {
            draft.accounts[phone] = {name, company: '', identity: crypto.randomUUID(), verification: 'none', profile: {email: str(v, 'email')},
              legal: {}, cases: [], responses: {}, threads: {}, projects: {}}
          } else draft.clients[phone] = name
          signIn(draft,role,phone)
          if (order) draft.orderId = order.id
        })
        finish()
        navigate(provider ? 'provider-profile' : 'client-company')
      }}>{login}</Form>
  </Frame>
}

