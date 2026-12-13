// @role заказчик
'use client'

import { EmptyState } from '@/shared/ui/illustration'
import { SelectField } from '@/shared/ui/select-field'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LockKeyhole, Radio, Search, SlidersHorizontal, ChevronDown } from '@/shared/ui/icons'
import Link from 'next/link'
import { useScreenPath } from '@/shared/routing/navigation'
import { Agreement, Work, Results } from '@/widgets/agreement'
import { Chat, ReplyHistory } from '@/widgets/negotiation'
import { negotiating, chooseTeam, mayDiscuss, useDemo } from '@/entities/session'
import e from './exchange.module.css'
import { emptyFilters, isPublished, listing, matches, offers, winner } from '../model/market'
import { text } from '../model/specification'
import type { Candidate } from '../model/project'
import s from './project.module.css'

export function Catalog<T extends Candidate>({teams,children,sidebar}:{teams:T[];sidebar?:ReactNode;children:(team:T)=>ReactNode}) {
  const [filtersOpen,setFiltersOpen] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const hasSidebar = Boolean(sidebar)
  useEffect(() => {
    const node = panel.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      node.style.setProperty('--panel-height', entry.contentRect.height + 'px')
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasSidebar])
  const [filters,set] = useState(emptyFilters)
  const [expanded,toggle] = useState(false)
  const results = teams.filter(team => matches(team,filters))
  const controls = {industry:'Отрасль',kind:'Тип решения',skill:'Услуга',technology:'Технология'}
  const active = Object.values(filters).some(Boolean)
  const selectField = (key:keyof typeof controls, placeholder = 'Все') => {
    const values = teams.flatMap(t => key === 'skill' ? t.skills : key === 'technology' ? [...t.technologies,offers[t.id]?.technology] : [offers[t.id]?.[key]])
    return <label key={key}>{controls[key]}
      <SelectField value={filters[key]} onChange={event => set({...filters,[key]:event.target.value})}>
        <option value="">{placeholder}</option>
        {[...new Set(values.filter(Boolean))].map(v => <option key={v}>{v}</option>)}
      </SelectField>
    </label>
  }
  const fields = <>
    <div className={s.search}>
      <label><Search size={18}/><input type="search" aria-label="Поиск по каталогу" placeholder={sidebar ? 'Поиск подрядчиков' : 'Компания, услуга или кейс'}
        value={filters.query} onChange={event => set({...filters,query:event.target.value})}/></label>
      {!sidebar && <button aria-expanded={expanded} onClick={() => toggle(!expanded)}><SlidersHorizontal size={16}/>Фильтры</button>}
    </div>
    {sidebar && <>
      <button type="button" className={e.mobileToggle} aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>Фильтры<ChevronDown size={18}/></button>
      {selectField('industry','Все отрасли')}
      {selectField('technology','Все технологии')}
      <button className={e.more} aria-expanded={expanded} onClick={() => toggle(!expanded)}>Ещё фильтры<ChevronDown size={18}/></button>
    </>}
    {expanded && <div data-extra className={s.filters}>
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
  const cards = active && !results.length
    ? <EmptyState subject="search" title="Нет совпадений"><p>Попробуйте другую специализацию или измените бюджет.</p></EmptyState>
    : results.map(children)
  if (!sidebar) return <>{fields}{cards}</>
  return <div className={e.layout}>
    <aside ref={panel}><div data-open={filtersOpen} className={e.filters}>{fields}</div>{sidebar}</aside>
    <div className={e.results}>
      {cards}
      {!active && !results.length && <p className={s.panel}>{teams.length ? 'Измените фильтры или запрос.' : 'Нет доступных подрядчиков.'}</p>}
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
  const id = text(c,'draftId')
  const accounts = Object.values(state.accounts)
  const selected = accounts.find(a => a.identity === chosen)
  const order = selected?.orders?.[id] ?? state.invites.find(item => item.id === id && item.recipient === chosen)
  const project = selected?.projects[id]
  const execution = project?.kind === 'safe' && !negotiating.includes(project.status)
  const replies = teams.flatMap(team => {
    const account = accounts.find(a => a.identity === team.id)
    const reply = account?.responses[id]
    const invited = state.invites.some(i => i.id === id && i.recipient === team.id)
    if (!account || (!live && !invited && !chosen) || (!reply && !account.threads[id]?.length)) return []
    return [{team,reply,account}]
  })
  const show = (team?:Candidate) => {
    select(team)
    dialog.current?.showModal()
  }
  if (overview && !live && !chosen && !replies.length) return null
  const title = chosen ? 'Исполнитель выбран' : live ? 'Опубликовано на бирже' : 'Закрытый проект'
  return <section className={s.panel} aria-label="Публикация проекта">
    <div className={s.row}>
      <div className={s.visibility}>
        {live ? <Radio size={20}/> : <LockKeyhole size={18}/>}
        <strong>{title}</strong>
        {live && <small>{new Date(text(c,'publishedAt')).toLocaleDateString('ru-RU')}</small>}
      </div>
      {chosen ? <strong>{text(c,'chosenName')} · {selected?.projects[id]?.status || 'Согласование условий'}</strong> : overview ?
        <Link href={path('client-exchange') + '#replies'}>Отклики · {replies.length}</Link> : live ?
        <button onClick={() => show()}>Снять с публикации</button> :
        <button onClick={() => show()}>Опубликовать на бирже</button>}
    </div>
    {selected && order && selected.verification === 'approved' && state.selections?.[id] === selected.identity &&
      (execution ? <>
        <Work team={selected} id={id} role="customer"/>
        <Results team={selected} id={id} role="customer"/>
        <details open={project.status === 'Ожидает резервирования'}><summary><ChevronDown size={16}/>Условия и история версий</summary>
          <Agreement team={selected} order={order} side="customer"/></details>
      </> : <Agreement team={selected} order={order} side="customer"/>)}
    {!live && !chosen && <small>Задание видят только приглашённые команды. Опубликуйте его, чтобы получить другие отклики.</small>}
    {!overview && <>
      {live && <details><summary><ChevronDown size={16}/>Что видят команды</summary><p>{c.listing}</p></details>}
      <small>Деморежим. Публикация, отклики и выбор команды сохраняются в этом браузере.</small>
      <h2>Отклики · {replies.length}</h2>
      {!replies.length && <p>Пока нет откликов от проверенных команд.</p>}
      {replies.map(({team,reply,account}) => {
        const fields = reply?.fields
        const version = account.orders?.[id]?.version
        const outdated = version && version !== (c.version || '1')
        const active = mayDiscuss(state,account,id) && reply?.status !== 'Отозван'
        return <div key={team.id} className={s.sent}>
          <div className={s.row}><strong>{team.name}</strong>
            <span className={s.verified}>{reply?.status || 'Запрос уточнения'}</span></div>
          {outdated && <small>Оценка относится к ТЗ №{version}. Попросите команду обновить условия.</small>}
          {fields && <>
            <strong>{Number(fields.amount).toLocaleString('ru-RU')} ₽ · {fields.weeks} нед. · {fields.pricing}</strong>
            <p>{fields.letter}</p>
            {fields.cases && <p>Кейсы · {fields.cases}</p>}
          </>}
          <div className={s.row}>
            <button className={s.link} onClick={() => open(team)}>Профиль команды</button>
            {active && !chosen && !outdated && reply?.status === 'Отправлен' && <button onClick={() => update(d => {
              const target = Object.values(d.accounts).find(a => a.identity === team.id)
              if (target && mayDiscuss(d,target,id) && target.responses[id]?.status === 'Отправлен')
                target.responses[id].status = 'На рассмотрении'
            })}>Взять на рассмотрение</button>}
            {active && !outdated && !chosen && fields && <button onClick={() => show(team)}>Выбрать исполнителя</button>}
          </div>
          {reply && <ReplyHistory reply={reply}/>}
          {active && <Conversation identity={team.id}/>}
        </div>
      })}
    </>}
    <dialog ref={dialog} className={s.dialog} aria-labelledby="publication-title">
      <h2 id="publication-title">{candidate ? 'Выбрать ' + candidate.name + '?' : live ? 'Снять задание с биржи?' : 'Проверить публикацию'}</h2>
      {candidate ? <p>После подтверждения приём откликов и отправка приглашений завершатся. Выбор сохранится в обзоре проекта.</p> :
        live ? <p>Отклики с открытой биржи будут скрыты. Личные приглашения сохранятся.</p> : <>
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
            if (candidate) {
              chooseTeam(d,candidate.id)
            } else {
              if (live) delete d.publication
              else {
                current.draftId ||= crypto.randomUUID()
                d.publication = {
                  id:text(current,'draftId'),createdAt:new Date().toISOString(),scale:text(c,'scale'),version:text(c,'version'), title:(text(c,'problem') || 'Проект').slice(0,100),
                  industry:text(c,'industry'), problem:text(c,'problem'), summary:text(c,'scope'),
                  spec:listing(c),budget:Number(c.priceMax || c.priceMin) || undefined,
                  weeks:Number(c.weeksMax || c.weeksMin) || undefined,
                }
              }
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

export function Conversation({identity}:{identity:string}) {
  const {state} = useDemo()
  const id = text(state.customer,'draftId')
  const team = Object.values(state.accounts).find(a => a.identity === identity)
  if (!team || !mayDiscuss(state,team,id) || !team.threads[id]) return null
  return <Chat key={JSON.stringify([identity,id])} team={team} id={id} side="customer"/>
}
