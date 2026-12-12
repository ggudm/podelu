// @role заказчик
'use client'

import { useState } from 'react'
import { ArrowRight, Building2, FileText, Pencil, ScanSearch } from 'lucide-react'
import { useDemo } from '@/entities/session'
import { useNavigate } from '@/shared/routing/navigation'
import { Action } from '@/shared/ui/flow'
import { field, Form, str, strings } from '@/shared/ui/form'
import { industries } from '../model/diagnosis'
import { aiOptions, approved, assess, documentFields, estimate, pairs, savePairs, scales, sections, text, type Customer } from '../model/specification'
import s from './review.module.css'

const profile = [
  field('company', 'Компания'), field('industry', 'Отрасль', {type:'select', options:industries}),
  field('business', 'Деятельность', {type:'textarea'}),
  field('scale', 'Масштаб', {type:'select', options:scales}),
  field('software', 'Используемые системы'),
]
const details = [
  field('problem', 'Проблема', {type:'textarea', required:true}),
  field('cause', 'Возможная причина', {type:'textarea', required:true}),
  field('target', 'Желаемый результат', {type:'textarea', required:true}),
  field('solution', 'Решение', {type:'textarea', required:true}),
  field('reason', 'Почему это подходит', {type:'textarea', required:true}),
  field('ai', 'Нужен ли ИИ', {type:'select', options:aiOptions, required:true}),
]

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
  const [edit, setEdit] = useState<'profile' | 'pair' | 'correct' | 'deadline' | null>(null)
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
        {edit === 'pair' ? <Form key={'pair'+index} fields={details} defaults={pair}
          label="Сохранить решение" submit={v => {
            const revised = pairs(c)
            const entry = revised[index]
            const changed = str(v,'problem') !== pair.problem
            const next = assess(str(v,'problem'), c)
            for (const key of Object.keys(pair) as (keyof typeof pair)[]) {
              const incoming = str(v,key)
              entry[key] = changed && incoming === pair[key] && key !== 'target' && key !== 'problem' ? next[key] : incoming
            }
            revise(savePairs(revised))
          }}>{cancel}</Form> : <>
          <Facts items={details.map(f => [f.label, pair[f.name as keyof typeof pair]])}/>
          {edit === 'correct' ? <Form fields={[field('correction','В чём на самом деле проблема?', {type:'textarea', required:true})]}
            label="Пересчитать решение" submit={v => {
              const problem = str(v,'correction')
              const revised = pairs(c)
              revised[index] = {...pair, problem, ...assess(problem,c)}
              revise(savePairs(revised))
            }}>{cancel}</Form> : <div className={s.buttons}>
            <button disabled={!!edit} onClick={() => setEdit('pair')}><Pencil/>Изменить решение</button>
            <button disabled={!!edit} onClick={() => setEdit('correct')}>Проблема определена неверно</button>
          </div>}
        </>}
      </section>
    </div>
    <section className={s.summary}>
      <div><small>Оценка проекта · демо</small><strong>{range.price} · {range.time}</strong></div>
      <div><small>Желаемый срок</small><strong>{c.weeksMax ? 'До ' + c.weeksMax + ' нед.' : 'Пока не определён'}</strong></div>
      <button disabled={!!edit} onClick={() => setEdit('deadline')}>{c.weeksMax ? 'Изменить срок' : 'Указать срок'}</button>
    </section>
    {edit === 'deadline' && <section className={s.panel}>
      <Form fields={[field('weeksMax','Срок до, недель',{type:'number',required:true})]}
        defaults={c} label="Сохранить срок" submit={v => {
          revise({weeksMax: str(v,'weeksMax')})
        }}>{cancel}</Form>
    </section>}
    {message && <p role="status">{message}</p>}
    {!ready && <p>Для каждой задачи укажите проблему и желаемый результат.</p>}
    <div className={s.buttons}>
      {!edit && <Action to="client-brief">Вернуться к вопросам</Action>}
      <button className={s.primary} disabled={!ready || !!edit} onClick={() => {
        if (!c.confirmed) save({...documentFields(c), confirmed:'yes', version:String(Number(c.version || 0) + 1), approval:''})
        navigate('client-spec')
      }}>{c.confirmed ? 'Открыть ТЗ' : 'Подтвердить и сформировать ТЗ'}<ArrowRight/></button>
    </div>
  </div>
}

export function Specification() {
  const {c, range} = useProject()
  if (!c.confirmed || !c.version) return <section className={s.panel}>
    <h2>Сначала подтвердите диагностику</h2><Action to="client-review">К результатам диагностики</Action>
  </section>
  const locked = approved(c)
  return <div className={s.root}>
    <div className={s.document}>
      <article className={s.panel}>
        <h2><FileText/>Версия {c.version}</h2>
        {Object.entries(sections).map(([key,title]) => <section key={key}><h3>{title}</h3><p>{text(c,key)}</p></section>)}
        <Action to="client-review">Вернуться к диагностике</Action>
      </article>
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
          <Terms key={String(c.draftId) + ':' + c.version}/>
        </>}
      </aside>
    </div>
  </div>
}


function Terms() {
  const {c, save, navigate} = useProject()
  // Preserve notes and ranges when reopening diagnostics, never carry approval to another version.
  const [initial] = useState(c)
  return (
    <div className={s.terms} onChange={event => {
      const input = event.target
      if ((input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) && input.name !== 'accepted') {
        save({[input.name]: input.value})
      }
    }}>
      <Form fields={[
      field('notes','Примечания',{type:'textarea'}),
      field('priceMin','Бюджет от, ₽',{type:'number'}), field('priceMax','Бюджет до, ₽',{type:'number'}),
      field('weeksMin','Срок от, недель',{type:'number'}), field('weeksMax','Срок до, недель',{type:'number', required:true}),
      field('accepted','Подтверждаю срок и версию ТЗ №' + c.version,{type:'check',required:true}),
    ]} defaults={initial} label="Утвердить ТЗ и подобрать подрядчиков" submit={v => {
      for (const [min,max] of [['priceMin','priceMax'],['weeksMin','weeksMax']]) {
        if (v[min] && v[max] && Number(v[min]) > Number(v[max])) return {fields:{[max]:'Верхняя граница меньше нижней'}}
      }
      save({...strings(v), approval:c.version})
      navigate('client-match')
      }}/>
    </div>
  )
}
