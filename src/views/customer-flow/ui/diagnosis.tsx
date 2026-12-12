// @role заказчик
'use client'

import { useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Check, LoaderCircle, ScanSearch } from '@/shared/ui/icons'
import { get } from 'idb-keyval'
import { useDemo } from '@/entities/session'
import { AttachedBrief } from '@/features/request'
import { NavigationMode, useNavigate, useScreenPath } from '@/shared/routing/navigation'
import { Form, field, strings } from '@/shared/ui/form'
import { useDraft } from '@/shared/ui/use-draft'
import { areas, diagnosisSchema, industries, results, scenario, stages, statuses, type Answers } from '../model/diagnosis'
import s from './diagnosis.module.css'

function useContextData() {
  const {state, update} = useDemo()
  const mode = useContext(NavigationMode)
  const phone = state.phone.client
  const customer = state.customer
  const value = (name: string) => typeof customer[name] === 'string' ? customer[name] : ''
  const key = phone && state.clients[phone] ? 'podelu:industry:' + mode + ':' + phone : ''
  const save = (data: typeof customer) => update(draft => { Object.assign(draft.customer, data) })
  return {customer, value, key, save}
}

function Sources() {
  const {value} = useContextData()
  return <aside className={s.sources}>
    <h2>Ваш запрос</h2>
    <p>{value('segment') || 'Задача бизнеса'}</p>
    {value('problem') && <blockquote>{value('problem')}</blockquote>}
    {value('attachment') && <AttachedBrief storageKey={value('attachment')} name={value('fileName')} />}
    {value('website') && <p>Сайт компании<br/><b>{value('website')}</b></p>}
    {value('business') && <p>Описание бизнеса<br/><b>{value('business')}</b></p>}
    {value('profileIndustry') && <p>Отрасль из профиля<br/><b>{value('profileIndustry')}</b></p>}
  </aside>
}

export function CompanyContext() {
  const {customer, value, key, save} = useContextData()
  const navigate = useNavigate()
  return <div className={s.layout}>
    <div className={s.context}>
      <Form draftKey={value('draftId') && value('draftId') + ':company'} fields={[
        field('website', 'Сайт компании', {type: 'url'}),
        field('business', 'Чем занимается компания', {type: 'textarea'}),
      ]} defaults={customer} label="Отправить заявку" submit={values => {
        let known = value('industry')
        try { if (!known && key) known = sessionStorage.getItem(key) || '' } catch { /* Optional in demo. */ }
        save({...strings(values), profileIndustry: known, approval:'', confirmed:''})
        navigate('client-done')
      }} />
      <p>Если сайта нет или он недоступен, оставьте поле пустым. В демоверсии мы не открываем ссылки и не читаем содержимое файлов.</p>
    </div>
    <Sources />
  </div>
}

export function Analysis() {
  const {value, save} = useContextData()
  const attachment = value('attachment')
  const router = useRouter()
  const next = useScreenPath()('client-brief')
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  useEffect(() => {
    if (error) return
    let active = true
    const timer = setTimeout(async () => {
      if (step === 2 && attachment) {
        try {
          if (!(await get(attachment))) throw new Error()
        } catch {
          if (active) setError('Не удалось получить ТЗ из браузера. Повторите попытку или уточните задачу в анкете.')
          return
        }
      }
      if (!active) return
      if (step === stages.length - 1) router.replace(next)
      else setStep(step + 1)
    }, 850)
    return () => { active = false; clearTimeout(timer) }
  }, [attachment, error, next, router, step])
  return <div className={s.layout}>
    <section className={s.panel}>
      <div className={s.line}><ScanSearch size={26}/><span>Шаг {step + 1} из {stages.length}</span></div>
      <progress value={step + 1} max={stages.length} aria-label="Анализ заявки" />
      <ol aria-live="polite">{stages.map((stage, index) =>
        <li key={stage} aria-current={index === step ? 'step' : undefined}>
          {index < step ? <Check size={19}/> : index === step && !error ? <LoaderCircle className={s.spin} size={19}/> : <span>{index + 1}</span>}
          {stage}
        </li>)}</ol>
      {error && <div role="alert">{error}
        <div className={s.actions}>
          <button type="button" onClick={() => setError('')}>Повторить</button>
          <button type="button" onClick={() => {save({attachment: '', fileName: ''}); setError('')}}>Продолжить без файла</button>
        </div>
      </div>}
      <small>Демонстрация анализа. Вопросы подбираются по вашим ответам.</small>
    </section>
    <Sources />
  </div>
}

export function Brief() {
  const {customer, value, key, save} = useContextData()
  const navigate = useNavigate()
  const path = scenario(value('segment'))
  const known = value('industry') || value('profileIndustry')
  const form = useForm<Answers>({
    resolver: zodResolver(diagnosisSchema),
    defaultValues: {
      industry: known, areas: Array.isArray(customer.areas) ? customer.areas : [],
      priority: value('priority'), system: value('system'), software: value('software'),
      expected: value('expected'), additional: value('additional'),
    },
  })
  const draft = useDraft(value('draftId') && value('draftId') + ':brief', form)
  const {register, handleSubmit, control, setValue, formState: {errors, isReady, isSubmitting}} = form
  const [system, priority, industry] = useWatch({control, name: ['system', 'priority', 'industry']})
  const [editing, setEditing] = useState(false)
  const issue = (field: keyof Answers) => errors[field] && <small role="alert">{errors[field].message}</small>
  const options = (name: 'areas' | 'priority' | 'system', title: string, items: string[]) =>
    <fieldset aria-invalid={!!errors[name]}>
      <legend>{title}</legend>
      <div className={s.choices}>{items.map(item => <label key={item}>
        <input type={name === 'areas' ? 'checkbox' : 'radio'} value={item} {...register(name, {
          onChange: name === 'system' ? event => {
            if (event.target.value !== 'Да') setValue('software', '')
          } : undefined,
        })} />{item}
      </label>)}</div>
      {issue(name)}
    </fieldset>
  return <div className={s.layout}>
    <form className={s.panel} noValidate method="post" onSubmit={handleSubmit(answers => {
      const context = ['problem', 'fileName', 'website', 'business', 'profileIndustry'].filter(field => value(field))
      const resetChats = Object.fromEntries(Object.keys(customer).filter(id => id.startsWith('chat:')).map(id => [id, []]))
      save({...resetChats, ...results(value('problem'), answers), contextSources: context,
        confirmed:'', approval:'', causes:[], targets:[], reasons:[], aiNeeds:[], picked:[],
        industrySource: answers.industry === value('profileIndustry') ? 'Профиль' : 'Анкета'})
      try { if (key) sessionStorage.setItem(key, answers.industry) } catch { /* Optional in demo. */ }
      draft.clear()
      navigate('client-review')
    })}>
      {known && industry && !editing ? <div className={s.line}>
        <span>Отрасль · {industry}</span><button type="button" onClick={() => setEditing(true)}>Изменить</button>
      </div> : <label>Отрасль
        <select {...register('industry')} aria-invalid={!!errors.industry}>
          <option value="">Выберите отрасль</option>
          {industries.map(item => <option key={item}>{item}</option>)}
        </select>{issue('industry')}
      </label>}
      {options('priority', path.question, path.options)}
      {options('areas', 'Какие области затрагивает задача?', areas)}
      {options('system', 'Используете ли вы сейчас ИТ-систему для этой задачи?', statuses)}
      {system === 'Да' && <label>Какую систему используете? (необязательно)
        <input {...register('software')} maxLength={200} placeholder="Например, 1С или Битрикс24" />
      </label>}
      <label>{path.result}
        <textarea {...register('expected')} maxLength={1500} aria-invalid={!!errors.expected}
          placeholder={priority === 'Выручка' ? 'Например, увеличить средний чек на 10%' : 'Опишите, что должно измениться'} />
        {issue('expected')}
      </label>
      <label>Дополнительные проблемы (необязательно)
        <textarea {...register('additional')} maxLength={1500} placeholder="Каждую проблему начните с новой строки" />
      </label>
      {draft.warning && <small role="status">{draft.warning}</small>}
      <button className={s.submit} disabled={!isReady || isSubmitting}>Проверить информацию <ArrowRight size={19}/></button>
    </form>
    <Sources />
  </div>
}
