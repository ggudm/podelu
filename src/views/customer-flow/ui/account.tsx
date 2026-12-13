// @role заказчик
'use client'

import Link from 'next/link'
import {useState} from 'react'
import {useDemo,type DemoState} from '@/entities/session'
import {useScreenPath} from '@/shared/routing/navigation'
import {field,Form,strings} from '@/shared/ui/form'
import {Building2,Pencil,ArrowRight,Bell,FileText,Settings} from '@/shared/ui/icons'
import {industries} from '../model/diagnosis'
import {scales,text} from '../model/specification'
import s from './account.module.css'

const personal = [
  field('name','ФИО',{required:true,max:120,autoComplete:'name'}),
  field('position','Должность',{max:100}),
  field('email','Рабочая почта',{type:'email',autoComplete:'email'}),
]
const company = [
  field('company','Название компании',{required:true,max:160}),
  field('website','Сайт компании',{type:'url'}),
  field('industry','Отрасль',{type:'select',options:industries}),
  field('scale','Размер команды',{type:'select',options:scales}),
  field('business','Чем занимается компания',{type:'textarea',max:1500}),
  field('software','Используемые системы',{max:200}),
]
type Account = NonNullable<DemoState['customerAccounts']>[string]

export function CustomerAccount({settings=false}:{settings?:boolean}) {
  const {state,update} = useDemo()
  const path = useScreenPath()
  const [edit,setEdit] = useState<'person'|'company'>()
  const [notice,notify] = useState('')
  const phone = state.phone.client
  if (!phone || !state.clients[phone]) return <div className={s.card}>
    <h2>Войдите в аккаунт заказчика</h2>
    <Link href={path('client-login')}>Войти по телефону</Link>
  </div>
  const account = state.customerAccounts?.[phone]
  const name = state.clients[phone]
  const number = phone.replace(/^7(\d{3})(\d{3})(\d{2})(\d{2})$/,'+7 ($1) $2-$3-$4')
  const business:Record<string,string> = account?.business ??
    Object.fromEntries(company.map(f => [f.name,text(state.customer,f.name)]))
  function save(patch:Account,newName?:string) {
    update(d => {
      if (!phone || d.phone.client !== phone) return
      d.customerAccounts ??= {}
      d.customerAccounts[phone] = {...d.customerAccounts[phone],...patch}
      if (newName) d.clients[phone] = newName
    })
    setEdit(undefined)
    notify('Изменения сохранены')
  }
  const cancel = <button type="button" onClick={() => setEdit(undefined)}>Отмена</button>
  const editButton = (part:'person'|'company',label:string) =>
    <button type="button" disabled={!!edit} onClick={() => {notify('');setEdit(part)}}><Pencil size={17}/>{label}</button>
  const preferences = [
    {key:'muted',icon:Bell,label:'Счётчик уведомлений',hint:'Показывать количество непрочитанных уведомлений на колокольчике.',
      checked:!(account?.muted ?? (state.customer.muted === 'yes'))},
    {key:'prefill',icon:FileText,label:'Автозаполнение заявок',hint:'Подставлять сохранённые данные компании в новые проекты.',
      checked:account?.prefill !== false},
  ] as const
  return <div className={s.layout}>
    <section className={s.card}>
      <div className={s.identity}>
        <span aria-hidden="true">{name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase()}</span>
        <div><h2>{name}</h2><p>{account?.position || 'Заказчик'}</p></div>
      </div>
      {edit === 'person' ? <Form fields={personal} defaults={{name,position:account?.position,email:account?.email}}
        label="Сохранить данные" submit={values => {
          const {name,email,position} = strings(values)
          save({email,position},name)
        }}>{cancel}</Form> : <>
        <dl>
          <div><dt>Телефон для входа</dt><dd>{number}</dd></div>
          <div><dt>Рабочая почта</dt><dd>{account?.email || <button type="button" disabled={!!edit} onClick={() => setEdit('person')}>Добавить почту</button>}</dd></div>
        </dl>
        {settings ? <Link href={path('client-profile')}>Открыть профиль <ArrowRight size={18}/></Link> :
          editButton('person','Изменить личные данные')}
      </>}
    </section>
    <div className={s.stack}>
      {settings ? <>
        <section className={s.card}>
          <h2>Настройки аккаунта</h2>
          {preferences.map(({key,icon:Icon,label,hint,checked}) => <label key={key} className={s.preference}>
            <Icon size={22}/><span><strong>{label}</strong><small>{hint}</small></span>
            <input type="checkbox" role="switch" aria-label={label} checked={checked}
              onChange={() => save({[key]:key === 'muted' ? checked : !checked})}/>
          </label>)}
        </section>
        <section className={s.card}>
          <h2>Деморежим</h2>
          <p>{state.showcaseProjects ? 'Вы работаете с примерами проектов. При выходе откроется ваша обычная сессия.' :
            'Попробуйте работу с 12 примерами проектов. Данные вашей заявки сохранятся отдельно.'}</p>
          <a href={path('client-dashboard')+(state.showcaseProjects ? '?demo=0' : '?demo=1')}>
            {state.showcaseProjects ? 'Выйти из деморежима' : 'Открыть деморежим'} <ArrowRight size={18}/>
          </a>
        </section>
      </> : <>
        <section className={s.card}>
          <div className={s.heading}>
            <h2><Building2 size={24}/>Компания</h2>
            {edit !== 'company' && editButton('company',business.company ? 'Изменить компанию' : 'Добавить компанию')}
          </div>
          {edit === 'company' ? <>
            <p>Изменения сохранятся в профиле. Данные текущего проекта и отправленные ТЗ останутся прежними.</p>
            <Form fields={company} defaults={business} label="Сохранить компанию" submit={values => save({business:strings(values)})}>{cancel}</Form>
          </> : <>
            <dl className={s.facts}>{company.map(f => <div key={f.name}>
              <dt>{f.label}</dt><dd>{business[f.name] || <button type="button" disabled={!!edit} aria-label={'Заполнить · '+f.label}
                onClick={() => setEdit('company')}>Заполнить</button>}</dd>
            </div>)}</dl>
            {!account?.business && <p>Здесь показаны данные текущей заявки. Сохраните компанию в профиле для следующих проектов.</p>}
          </>}
        </section>
        <div className={s.links}>
          <Link href={path('client-settings')}><Settings size={18}/>Настройки аккаунта</Link>
          {state.customer.problem && <Link href={path('client-review')}>Профиль бизнеса в проекте <ArrowRight size={18}/></Link>}
        </div>
      </>}
      <span role="status">{notice}</span>
    </div>
  </div>
}
