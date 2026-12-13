// @role заказчик
'use client'

import { DocumentReveal } from './document-reveal'
import { Illustration } from '@/shared/ui/illustration'
import { useState } from 'react'
import { ArrowRight, Building2, ChevronDown, Pencil, ScanSearch } from '@/shared/ui/icons'
import { useDemo } from '@/entities/session'
import { useNavigate } from '@/shared/routing/navigation'
import { Action } from '@/shared/ui/flow'
import { field, Form, strings } from '@/shared/ui/form'
import { industries } from '../model/diagnosis'
import { approved, assess, documentFields, estimate, pairs, savePairs, scales, sections, text, type Customer } from '../model/specification'
import { Deadline, Terms } from './conditions'
import { SolutionChat } from './solution-chat'
import s from './review.module.css'

const profile = [
  field('company', 'Компания'), field('industry', 'Отрасль', {type:'select', options:industries}),
  field('business', 'Деятельность', {type:'textarea'}),
  field('scale', 'Масштаб', {type:'select', options:scales}),
  field('software', 'Используемые системы'),
]
const details = [
  ['problem','Проблема'], ['cause','Возможная причина'], ['target','Желаемый результат'],
  ['solution','Решение'], ['reason','Почему это подходит'], ['ai','Нужен ли ИИ'],
] as const

function useProject() {
  const {state, update} = useDemo()
  const c = state.customer
  const navigate = useNavigate()
  const save = (patch: Customer) => update(draft => {Object.assign(draft.customer, patch)})
  return {c, save, navigate, range:estimate(c)}
}

function Facts({items}: {items: [string, string][]}) {
  return <dl>{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Не указано'}</dd></div>)}</dl>
}

export function Review() {
  const {c, save, navigate, range} = useProject()
  const [index, select] = useState(0)
  const [edit, setEdit] = useState<'profile' | 'chat' | 'deadline' | null>(null)
  const [message, notify] = useState('')
  const list = pairs(c)
  const pair = list[index] || list[0]
  const ready = list.every(p => p.problem && p.solution && p.target)
  function revise(patch: Customer) {
    save({...patch, approval:'', confirmed:'', picked:[]})
    setEdit(null)
    notify('Данные обновлены. Проверьте решение и оценку перед подтверждением.')
  }
  const cancel = <button className="secondary" type="button" onClick={() => setEdit(null)}>Отмена</button>
  return <div className={s.root}>
    <div className={s.columns}>
      <section className={s.panel}>
        <h2><Building2/>Профиль бизнеса</h2>
        {edit === 'profile' ? <Form fields={profile} defaults={c} label="Сохранить профиль" submit={v => {
          const patch = strings(v)
          const revised = pairs(c)
          if (patch.software !== text(c, 'software')) {
            for (const entry of revised) {
              const before = assess(entry.problem, c)
              if (entry.solution === before.solution) entry.solution = assess(entry.problem, {...c, ...patch}).solution
            }
          }
          revise({...patch, ...savePairs(revised)})
        }}>{cancel}</Form> : <>
          <Facts items={profile.map(f => [f.label, text(c,f.name)])}/>
          {c.website && <Facts items={[[ 'Сайт', text(c,'website') ]]}/>}
          {Array.isArray(c.areas) && c.areas.length > 0 && <Facts items={[[ 'Области работы', c.areas.join(', ') ]]}/>}
          <button disabled={!!edit} onClick={() => setEdit('profile')}><Pencil/>Изменить профиль</button>
        </>}
      </section>
      <section className={s.panel}>
        <h2><ScanSearch/>Результат диагностики</h2>
        {list.length > 1 && <div className={s.buttons}>{list.map((_, i) =>
          <button key={i} disabled={!!edit} aria-pressed={index === i} onClick={() => select(i)}>Проблема {i + 1}</button>)}</div>}
        <Facts items={details.map(([key,label]) => [label, pair[key]])}/>
        {edit === 'chat'
          ? <SolutionChat c={c} index={index} apply={revise} close={() => setEdit(null)}/>
          : <button className={s.discuss} disabled={!!edit} onClick={() => setEdit('chat')}>Уточнить в чате<ArrowRight/></button>}
      </section>
    </div>
    {message && <p role="status">{message}</p>}
    <div className={s.confirmBar} data-edit={edit}>
      {edit === 'deadline' && <div className={s.deadline}>
        <Deadline c={c} save={revise} cancel={() => setEdit(null)}/>
      </div>}
      <div className={s.estimateLine}>
        <div><small>Оценка проекта · демо</small><strong>{range.price}</strong></div>
        <div><small>Срок разработки</small><strong>{range.time}</strong></div>
        <div><small>Желаемый срок</small>
          <button className={s.changeDate} aria-label={c.weeksMax ? 'Изменить срок' : undefined} disabled={!!edit} onClick={() => setEdit('deadline')}>
            {c.weeksMax ? <>{c.weeksMin ? c.weeksMin + '–' : 'До '}{c.weeksMax} нед. <Pencil/></> : 'Указать срок'}
          </button>
        </div>
      </div>
      {(edit || !ready) && <span id="confirm-hint" role="status">{edit === 'chat'
        ? 'Примените изменения или закройте чат, чтобы перейти к ТЗ.'
        : edit ? 'Сохраните изменения или отмените редактирование.'
        : 'Для каждой задачи укажите проблему и желаемый результат.'}</span>}
      <div className={s.confirmActions}>
        {!edit && <Action to="client-brief">Назад</Action>}
        <button className={s.primary} disabled={!ready || !!edit}
          aria-describedby={edit || !ready ? 'confirm-hint' : undefined} onClick={() => {
          if (!c.confirmed) save({...documentFields(c), confirmed:'yes', version:String(Number(c.version || 0) + 1), approval:''})
          navigate('client-spec')
        }}>{c.confirmed ? 'Открыть ТЗ' : 'Подтвердить и сформировать ТЗ'}<ArrowRight/></button>
      </div>
    </div>
  </div>
}

export function Specification() {
  const {c, save, range} = useProject()
  if (!c.confirmed || !c.version) return <section className={s.panel}>
    <h2>Сначала подтвердите диагностику</h2><Action to="client-review">К результатам диагностики</Action>
  </section>
  const locked = approved(c)
  const contents = <nav aria-label="Разделы ТЗ">
    {Object.entries(sections).map(([key,title],i) =>
      <a key={key} href={'#spec-'+key}><span>0{i+1}</span>{title}</a>)}
  </nav>
  return <div className={s.root}>
    <div className={s.document}>
      <div className={s.contents}>
        <strong>Оглавление</strong>{contents}
        <details><summary><ChevronDown size={16}/>Оглавление</summary>{contents}</details>
      </div>
      <DocumentReveal>
        <h2><Illustration subject="document" size={48}/>Версия {c.version}</h2>
        {Object.entries(sections).map(([key,title]) => <section key={key} id={'spec-'+key} tabIndex={-1}><h3>{title}</h3><p>{text(c,key)}</p></section>)}
        <Action to="client-review">Вернуться к диагностике</Action>
      </DocumentReveal>
      <aside className={s.panel}>
        <h2>Условия проекта</h2>
        <p className={s.estimate}>Ориентир в демо<br/><b>{range.price} · {range.time}</b></p>
        <p>Бюджет и сроки отражают ваши пожелания. Итоговые условия вы согласуете с исполнителем.</p>
        {locked ? <>
          <Facts items={[[ 'Примечания', text(c,'notes') ], ['Бюджет, ₽',[c.priceMin,c.priceMax].filter(Boolean).join('–')],
            ['Срок, недель',[c.weeksMin,c.weeksMax].filter(Boolean).join('–')]]}/>
          <Action to="client-match" primary>Подобрать подрядчиков</Action>
        </> : <>
          {Number(c.version) > 1 && <p role="status">ТЗ пересобрано. Проверьте примечания и условия предыдущей версии.</p>}
          <Terms c={c} save={save} key={String(c.draftId) + ':' + c.version}/>
        </>}
      </aside>
    </div>
  </div>
}
