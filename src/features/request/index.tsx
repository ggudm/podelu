// @role заказчик
'use client'

import { useContext, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { get, set, del } from 'idb-keyval'
import { Paperclip, X } from '@/shared/ui/icons'
import { useDemo } from '@/entities/session'
import { useDraft } from '@/shared/ui/use-draft'
import { NavigationMode, useNavigate } from '@/shared/routing/navigation'
import s from './request.module.css'

const segments = ['Есть боль, но нет решения', 'Есть боль, есть решение', 'Нет проблемы, ищу точки роста']
const hints = [
  'Например, заявки теряются между почтой и мессенджерами…',
  'Какое решение хотите внедрить и какую задачу оно закроет?',
  'Расскажите о компании и о том, что хотелось бы улучшить…',
]

type FileIssue = {message: string; retry?: () => void; missing?: boolean}

const requestSchema = z.object({
  segment: z.string().refine(v => segments.includes(v), 'Выберите вашу ситуацию'),
  problem: z.string().trim().max(3000, 'Максимум 3000 символов'),
  attachment: z.string(),
  fileName: z.string(),
}).refine(v => v.problem || v.attachment, {path: ['problem'], message: 'Заполните поле или прикрепите ТЗ'})

export function useRequest() {
  const navigate = useNavigate()
  const mode = useContext(NavigationMode)
  const { update } = useDemo()
  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {segment: '', problem: '', attachment: '', fileName: ''},
  })
  const draft = useDraft('request', form)
  const fileInput = useRef<HTMLInputElement>(null)
  const [operation, setOperation] = useState('')
  const [issue, setIssue] = useState<FileIssue>()
  const [redirecting, setRedirecting] = useState(false)
  const {register, control, handleSubmit, setValue, setError, clearErrors, formState: {errors, isReady, isSubmitting}} = form
  const [segment, attachment, fileName] = useWatch({control, name: ['segment', 'attachment', 'fileName']})
  const submitting = isSubmitting || redirecting
  const disabled = !isReady || !!operation || submitting
  const selected = segments.indexOf(segment)
  const placeholder = hints[selected] ?? 'Опишите задачу своими словами или прикрепите готовое ТЗ'
  async function replace(file?: File) {
    clearErrors('root')
    setIssue(undefined)
    if (file && !/\.(pdf|docx?|txt)$/i.test(file.name)) return setIssue({message: 'Выберите PDF, DOC, DOCX или TXT'})
    if (file && !file.size) return setIssue({message: 'Файл пуст'})
    if (file && file.size > 10 * 1024 * 1024) return setIssue({message: 'Размер файла превышает 10 МБ'})
    setOperation(file ? 'Сохраняем…' : 'Удаляем…')
    try {
      const key = attachment || mode + ':' + crypto.randomUUID()
      if (file) await set(key, file)
      else await del(key)
      if (file) clearErrors('problem')
      setValue('fileName', file?.name ?? '')
      setValue('attachment', file ? key : '')
    } catch {
      setIssue({message: 'Не удалось обновить вложение в браузере.', retry: () => void replace(file)})
    } finally { setOperation('') }
  }
  const submit = handleSubmit(async values => {
    if (disabled || issue) return
    try {
      if (values.attachment && !(await get(values.attachment))) return setIssue({message: 'Файл недоступен. Замените или удалите его.', missing: true})
      update(state => {
        state.pendingRequest = {...values, draftId: crypto.randomUUID()}
        delete state.challenges?.client
        delete state.confirmed.client
      })
      navigate('client-login')
      setRedirecting(true)
    } catch {
      setError('root', {message: 'Не удалось сохранить заявку. Повторите отправку.'})
    }
  })
  const attachmentField = <section className={s.files} aria-label="Техническое задание" aria-busy={!!operation}>
    <input hidden type="file" ref={fileInput} disabled={disabled} accept=".pdf,.doc,.docx,.txt"
      aria-label="Прикрепить ТЗ" onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) void replace(file)
      }} />
    <button type="button" disabled={disabled} onClick={() => fileInput.current?.click()}>
      <Paperclip size={17}/>{operation || (fileName ? 'Заменить ТЗ' : 'Прикрепить ТЗ')}
    </button>
    {fileName ? <><strong role="status" title={fileName}>{fileName}</strong>
      <button type="button" aria-label="Удалить ТЗ" disabled={disabled} onClick={() => void replace()}><X size={16}/></button></>
      : <small>PDF, DOC, DOCX, TXT до 10 МБ</small>}
    {draft.warning && <small role="status">{draft.warning}</small>}
    {issue && <div className={s.issue}>
      <small role="alert">{issue.message}</small>
      {issue.retry && <button type="button" onClick={issue.retry}>Повторить</button>}
      {!issue.missing && <button type="button" onClick={() => setIssue(undefined)}>{fileName ? 'Оставить прежний файл' : 'Продолжить без файла'}</button>}
    </div>}
    {errors.root && <small role="alert">{errors.root.message}</small>}
  </section>
  return {register, submit, errors, selected, placeholder, disabled: disabled || !!issue, submitting, attachmentField, segments}
}

export function ViewerRequest() {
  const {register, submit, errors, disabled, submitting, placeholder, attachmentField} = useRequest()
  return <form className="fields customer-card" method="post" onSubmit={submit}>
    <label className="field">На каком этапе вы сейчас?
      <select aria-label="На каком этапе вы сейчас?" {...register('segment')} aria-invalid={!!errors.segment}>
        <option value="">Выберите вариант</option>
        {segments.map(value => <option key={value}>{value}</option>)}
      </select>
      {errors.segment && <small className="form-error" role="alert">{errors.segment.message}</small>}
    </label>
    <label className="field">Опишите задачу
      <textarea aria-label="Опишите задачу" placeholder={placeholder} {...register('problem')} maxLength={3000} aria-invalid={!!errors.problem}/>
      {errors.problem && <small className="form-error" role="alert">{errors.problem.message}</small>}
    </label>
    {attachmentField}
    <div className="next-actions"><button className="primary" disabled={disabled}>{submitting ? 'Отправляем…' : 'Отправить'}</button></div>
  </form>
}

export function AttachedBrief({storageKey, name}: {storageKey: string; name: string}) {
  const [error, setError] = useState(false)
  async function download() {
    try {
      const file = await get<File>(storageKey)
      if (!file) return setError(true)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      setError(false)
    } catch { setError(true) }
  }
  return <section className={s.files}>
    <button type="button" onClick={download}><Paperclip size={17}/>Скачать ТЗ</button>
    <strong title={name}>{name}</strong>
    {error && <small role="alert">Файл недоступен в этом браузере</small>}
  </section>
}

