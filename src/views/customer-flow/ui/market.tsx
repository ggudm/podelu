// @role заказчик
'use client'

import { useRef, useState, type ReactNode } from 'react'
import { LockKeyhole, Radio, Search, SlidersHorizontal, ChevronDown } from '@/shared/ui/icons'
import Link from 'next/link'
import { useScreenPath } from '@/shared/routing/navigation'
import { useDemo } from '@/entities/session'
import e from './exchange.module.css'
import { emptyFilters, isPublished, listing, matches, offers, winner } from '../model/market'
import { text } from '../model/specification'
import type { Candidate } from '../model/project'
import s from './project.module.css'

export function Catalog<T extends Candidate>({teams,children,sidebar}:{teams:T[];sidebar?:ReactNode;children:(team:T)=>ReactNode}) {
  const [filters,set] = useState(emptyFilters)
  const [expanded,toggle] = useState(false)
  const results = teams.filter(team => matches(team,filters))
  const controls = {industry:'Отрасль',kind:'Тип решения',skill:'Услуга',technology:'Технология'}
  const active = Object.values(filters).some(Boolean)
  const selectField = (key:keyof typeof controls, placeholder = 'Все') => {
    const values = teams.flatMap(t => key === 'skill' ? t.skills : [offers[t.id]?.[key]])
    return <label key={key}>{controls[key]}
      <select value={filters[key]} onChange={event => set({...filters,[key]:event.target.value})}>
        <option value="">{placeholder}</option>
        {[...new Set(values.filter(Boolean))].map(v => <option key={v}>{v}</option>)}
      </select>
    </label>
  }
  const fields = <>
    <div className={s.search}>
      <label><Search size={18}/><input type="search" aria-label="Поиск по каталогу" placeholder={sidebar ? 'Поиск подрядчиков' : 'Компания, услуга или кейс'}
        value={filters.query} onChange={event => set({...filters,query:event.target.value})}/></label>
      {!sidebar && <button aria-expanded={expanded} onClick={() => toggle(!expanded)}><SlidersHorizontal size={16}/>Фильтры</button>}
    </div>
    {sidebar && <>
      {selectField('industry','Все отрасли')}
      {selectField('technology','Все технологии')}
      <button className={e.more} aria-expanded={expanded} onClick={() => toggle(!expanded)}>Ещё фильтры<ChevronDown size={18}/></button>
    </>}
    {expanded && <div className={s.filters}>
      {!sidebar && selectField('industry')}
      {selectField('kind')}
      {selectField('skill')}
      {!sidebar && selectField('technology')}
      {(['budget','weeks'] as const).map(key => <label key={key}>
        {key === 'budget' ? 'Бюджет до, ₽' : 'Срок до, недель'}
        <input type="number" min="1" placeholder="Любой" value={filters[key]} onChange={e => set({...filters,[key]:e.target.value})}/>
      </label>)}
      <small>Стоимость и сроки взяты из демонстрационных оценок команд.</small>
    </div>}
    {active && <div className={s.row}><span role="status">{results.length ? 'Найдено команд · ' + results.length : 'Нет подходящих команд'}</span>
      <button onClick={() => set(emptyFilters)}>Сбросить фильтры</button></div>}
  </>
  if (!sidebar) return <>{fields}{results.map(children)}</>
  return <div className={e.layout}>
    <aside><div className={e.filters}>{fields}</div>{sidebar}</aside>
    <div className={e.results}>
      {results.map(children)}
      {!results.length && <p className={s.panel}>{teams.length ? 'Измените фильтры или запрос.' : 'Нет доступных подрядчиков.'}</p>}
    </div>
  </div>
}

export function Market({teams,open,overview}:{teams:Candidate[];open:(team:Candidate)=>void;overview:boolean}) {
  const {state,update} = useDemo()
  const path = useScreenPath()
  const c = state.customer
  const dialog = useRef<HTMLDialogElement>(null)
  const [candidate,select] = useState<Candidate>()
  const live = isPublished(c)
  const chosen = winner(c)
  const replies = teams.filter(team => offers[team.id])
  const show = (team?:Candidate) => {
    select(team)
    dialog.current?.showModal()
  }
  if (overview && !live) return null
  const title = chosen ? 'Исполнитель выбран' : live ? 'Опубликовано на бирже' : 'Закрытый проект'
  return <section className={s.panel} aria-label="Публикация проекта">
    <div className={s.row}>
      <div className={s.visibility}>
        {live ? <Radio size={20}/> : <LockKeyhole size={18}/>}
        <strong>{title}</strong>
        {live && <small>{new Date(text(c,'publishedAt')).toLocaleDateString('ru-RU')}</small>}
      </div>
      {chosen ? <strong>{text(c,'chosenName')}</strong> : overview ?
        <Link href={path('client-exchange') + '#replies'}>Отклики · {replies.length}</Link> : live ?
        <button onClick={() => show()}>Снять с публикации</button> :
        <button onClick={() => show()}>Опубликовать на бирже</button>}
    </div>
    {!live && <small>Задание видят только приглашённые команды. Опубликуйте его, чтобы получить другие отклики.</small>}
    {live && !overview && <>
      <details><summary><ChevronDown size={16}/>Что видят команды</summary><p>{c.listing}</p></details>
      <small>Деморежим. Публикация, отклики и выбор команды сохраняются в этом браузере.</small>
      <h2>Отклики · {replies.length}</h2>
      {!replies.length && <p>Пока нет откликов от проверенных команд.</p>}
      {replies.map(team => {
        const {letter,quote} = offers[team.id]
        return <div key={team.id} className={s.sent}>
          <div className={s.row}><strong>{team.name}</strong>
            <span className={s.verified}>{chosen ? chosen === team.id ? 'Исполнитель выбран' : 'Не выбран' :
              quote ? 'На рассмотрении' : 'Запрос уточнения'}</span></div>
          {quote && <strong>{quote.price.toLocaleString('ru-RU')} ₽ · {quote.weeks} нед. · {quote.fixed ? 'Фиксированная цена' : 'Предварительная оценка'}</strong>}
          <p>{letter}</p>
          <div className={s.row}>
            <button className={s.link} onClick={() => open(team)}>{team.featured?.title || 'Профиль команды'}</button>
            {!chosen && quote && <button onClick={() => show(team)}>Выбрать исполнителя</button>}
          </div>
        </div>
      })}
    </>}
    <dialog ref={dialog} className={s.dialog} aria-labelledby="publication-title">
      <h2 id="publication-title">{candidate ? 'Выбрать ' + candidate.name + '?' : live ? 'Снять задание с биржи?' : 'Проверить публикацию'}</h2>
      {candidate ? <p>После подтверждения приём откликов и отправка приглашений завершатся. Выбор сохранится в обзоре проекта.</p> :
        live ? <p>Демонстрационные отклики будут скрыты. Личные приглашения сохранятся.</p> : <>
          <p>Проверьте текст и примечания на наличие закрытых данных. Письмо, телефон и реквизиты отдельно не добавляются.</p>
          <p className={s.listing}>{listing(c)}</p>
          <small>Деморежим. Задание останется в этом браузере.</small>
        </>}
      <div className={s.row}>
        <button onClick={() => dialog.current?.close()}>Отмена</button>
        <button className={s.primary} onClick={() => {
          dialog.current?.close()
          update(d => {
            const current = d.customer
            if (winner(current) || listing(current) !== listing(c) || isPublished(current) !== live) return
            if (candidate && live) {
              current.chosenTeam = candidate.id
              current.chosenName = candidate.name
              current.picked = []
              current.failed = []
            } else {
              current.listing = live ? '' : listing(current)
              current.publishedAt = live ? '' : new Date().toISOString()
              current.chosenTeam = current.chosenName = ''
            }
          })
        }}>{candidate ? 'Подтвердить выбор' : live ? 'Снять задание' : 'Подтвердить публикацию'}</button>
      </div>
    </dialog>
  </section>
}
