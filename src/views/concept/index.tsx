// @role заказчик
'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useScreenPath } from '@/shared/routing/navigation'
import { useRef, useState } from 'react'
import { useRequest } from '@/features/request'
import { ArrowDownRight, ArrowUpRight, ArrowRight, ArrowUp, Plus, Check, X, FileText, ScanSearch, Users, Lightbulb, TrendingUp, CircleHelp } from '@/shared/ui/icons'
import s from './concept.module.css'

const choices = [
  { title: 'Ищу решение', icon: CircleHelp },
  { title: 'Знаю, что нужно', icon: Lightbulb },
  { title: 'Ищу точки роста', icon: TrendingUp },
]
function RequestForm() {
  const {register, submit, errors, selected, placeholder, disabled, submitting, attachmentField, segments} = useRequest()
  return <form id="request" className={s.request} method="post" aria-busy={submitting} onSubmit={submit}>
    <h2>С чего начнём?</h2>
    <fieldset aria-label="Выберите вашу ситуацию" disabled={submitting}
      aria-invalid={!!errors.segment} aria-describedby={errors.segment ? 'segment-error' : undefined}>
      {choices.map(({title, icon: Icon}, i) => <label key={title}>
        <input type="radio" {...register('segment')} value={segments[i]} checked={selected === i} />
        <Icon />{title}
      </label>)}
    </fieldset>
    {errors.segment && <p id="segment-error" className={s.error} role="alert">{errors.segment.message}</p>}
    <div className={s.editor}>
      <textarea {...register('problem')} aria-label="Опишите задачу" placeholder={placeholder} readOnly={submitting} rows={2}
        maxLength={3000} aria-invalid={Boolean(errors.problem)} aria-describedby={errors.problem ? 'form-note' : undefined} />
      {errors.problem && <p id="form-note" className={s.error} role="alert">{errors.problem.message}</p>}
      <div className={s.actions}>
        {attachmentField}
        <button type="submit" disabled={disabled}>{submitting ? 'Отправляем…' : 'Отправить'} <ArrowUp /></button>
      </div>
    </div>
  </form>
}

const steps = [
  [ScanSearch, 'Уточняем задачу', 'Вы описываете ситуацию и отвечаете на несколько вопросов о бизнесе.'],
  [FileText, 'Готовим ТЗ', 'Вы проверяете решение, редактируете требования и указываете желаемый бюджет и сроки.'],
  [Users, 'Подбираем команду', 'Вы сравниваете опыт подрядчиков и приглашаете одного или нескольких обсудить проект.'],
] as const

const questions = [
  ['Можно начать без готового ТЗ?', 'Да. Опишите, что мешает работе или какой результат хотите получить. Техническое задание подготовим по вашим ответам.'],
  ['Как выбирают исполнителей?', 'ПоДелу сопоставляет задачу со специализацией команд. У каждой рекомендации есть пояснение. Вы сами выбираете, кому отправить предложение.'],
  ['Когда нужно указать бюджет?', 'Указать желаемый диапазон можно при проверке ТЗ. Итоговую цену и сроки вы согласуете с исполнителем.'],
]

export function Concept() {
  const path = useScreenPath()
  const example = useRef<HTMLDialogElement>(null)
  const [menu, setMenu] = useState(false)
  return <main className={s.page} id="top">
    <div className={s.wrap}>
      <header className={s.header}>
        <a href="#top" className={s.brand}><Image src="/podelu.svg" alt="ПоДелу" width={190} height={62} unoptimized /></a>
        <nav><a href="#how">Как это работает</a><a href="#example" onClick={event => {
          event.preventDefault()
          example.current?.showModal()
        }}>Пример ТЗ</a><a href="#faq">Вопросы</a></nav>
        <div className={s.roles}>
          <button aria-expanded={menu} onClick={() => setMenu(!menu)} onKeyDown={e => {if (e.key === 'Escape') setMenu(false)}}>Заказчику <Plus /></button>
          {menu && <div><button onClick={() => setMenu(false)}>Заказчику <Check /></button><Link href={path('home-provider')}>Исполнителю <ArrowUpRight /></Link></div>}
        </div>
        <Link className={s.login} href={path('client-login')}>Войти <ArrowUpRight /></Link>
      </header>
      <div className={s.grid}>
        <section className={s.hero}>
          <div className={s.heroArt}>
            <Image src="/coil.webp" width={1250} height={1250} alt="" unoptimized preload />
          </div>
          <h1>От задачи<br />бизнеса<br />к ИТ-решению</h1>
          <p>Поможем разобраться в задаче,<br />подготовить ТЗ и найти команду<br />для реализации проекта.</p>
          <div className={s.cut}><a href="#request">Описать задачу <ArrowDownRight /></a></div>
        </section>
        <button className={s.sample} onClick={() => example.current?.showModal()}>
          <Image src="/layers.webp" alt="" width={800} height={800} unoptimized />
          <span>Пример<br />технического<br />задания</span>
          <i><ArrowUpRight /></i>
        </button>
        <a className={s.how} href="#how"><span>Как работает<br />ПоДелу</span><i><ArrowDownRight /></i></a>
      </div>
      <RequestForm />
      <section id="how" className={s.details}>
        <h2>Как работает ПоДелу</h2>
        <ol className={s.route}>
          {steps.map(([Icon, title, text], index) => <li key={title}>
            {index < steps.length - 1 && (
              <svg className={s.road} viewBox="0 0 400 92" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 20 H110 C200 20 200 72 290 72 H400" />
                <path d="M0 20 H110 C200 20 200 72 290 72 H400" />
              </svg>
            )}
            <span className={s.marker}><Icon aria-hidden="true" /></span>
            <div><h3>{title}</h3><p>{text}</p></div>
          </li>)}
        </ol>
      </section>
      <section id="faq" className={s.faq}><h2>Частые вопросы</h2>
        {questions.map(([title, text]) => <details key={title}><summary>{title}<Plus /></summary><p>{text}</p></details>)}
      </section>
      <footer><a href="#top">Наверх <ArrowUp size={18}/></a><Link href={path('home-provider')}>Стать исполнителем <ArrowUpRight size={18}/></Link></footer>
      <dialog ref={example} id="example" aria-labelledby="example-title" onClick={event => {
        if (event.target === event.currentTarget) example.current?.close()
      }}>
        <article>
          <button aria-label="Закрыть" onClick={() => example.current?.close()}><X /></button>
          <small>Пример ТЗ · Интеграция CRM</small>
          <h2 id="example-title">Единая очередь заявок</h2>
          <h3>Цель</h3><p>Собирать обращения из почты и мессенджера в CRM и сократить время первого ответа.</p>
          <h3>Объём работ</h3><p>Подключить два канала, настроить поиск дублей, назначение менеджеров и отчёт по времени ответа.</p>
          <h3>Критерии приёмки</h3><p>Все 20 тестовых обращений попадают в очередь. Каждое закреплено за менеджером. Повторное сообщение дополняет существующую карточку.</p>
          <a href="#request" onClick={() => example.current?.close()}>Описать свою задачу <ArrowRight /></a>
        </article>
      </dialog>
    </div>
  </main>
}
