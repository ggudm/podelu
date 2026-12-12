// @role заказчик
'use client'

import { useContext, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { get, set, del } from 'idb-keyval'
import { Paperclip, X } from 'lucide-react'
import { useDemo } from '@/entities/session'
import { useDraft } from '@/shared/ui/use-draft'
import { NavigationMode, useNavigate } from '@/shared/routing/navigation'
import s from './request.module.css'

const segments = ['Есть боль, но нет решения', 'Есть боль, есть решение', 'Нет проблемы, ищу точки роста']
const requestSchema = z.object({
  segment: z.string().refine(v => segments.includes(v), 'Выберите вашу ситуацию'),
  problem: z.string().trim().max(3000, 'Максимум 3000 символов'),
  attachment: z.string(),
  fileName: z.string(),
}).refine(v => v.problem || v.attachment, {path: ['problem'], message: 'Заполните поле или прикрепите ТЗ'})

export function useRequest(viewer = false) {
  const navigate = useNavigate()
  const mode = useContext(NavigationMode)
  const { update } = useDemo()
  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {segment: viewer ? '' : segments[0], problem: '', attachment: '', fileName: ''},
  })
  const draft = useDraft('request', form)
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const {register, control, handleSubmit, setValue, setError, clearErrors, formState: {errors, isReady, isSubmitting}} = form
  const [segment, attachment, fileName] = useWatch({control, name: ['segment', 'attachment', 'fileName']})
  const disabled = !isReady || busy || isSubmitting
  const fail = (message: string) => setError('attachment', {message})
  async function replace(file?: File) {
    clearErrors(['attachment', 'problem'])
    if (file && !/\.(pdf|docx?|txt)$/i.test(file.name)) return fail('Выберите PDF, DOC, DOCX или TXT')
    if (file && !file.size) return fail('Файл пуст')
    if (file && file.size > 10 * 1024 * 1024) return fail('Размер файла превышает 10 МБ')
    setBusy(true)
    try {
      const key = attachment || mode + ':' + crypto.randomUUID()
      if (file) await set(key, file)
      else await del(key)
      setValue('fileName', file?.name ?? '')
      setValue('attachment', file ? key : '')
    } catch {
      fail('Не удалось обновить вложение в браузере. Попробуйте ещё раз.')
    } finally { setBusy(false) }
  }
  const submit = handleSubmit(async values => {
    if (disabled) return
    try {
      if (values.attachment && !(await get(values.attachment))) return fail('Прикрепите файл повторно')
      update(state => {
        state.customer = {...values, draftId: crypto.randomUUID()}
      })
      draft.clear()
      navigate('client-login')
    } catch {
      setError('root', {message: 'Не удалось сохранить заявку. Повторите отправку.'})
    }
  })
  const attachmentField = <section className={s.files} aria-busy={busy}>
    <input hidden type="file" ref={fileInput} disabled={disabled} accept=".pdf,.doc,.docx,.txt"
      aria-label="Прикрепить ТЗ" onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) void replace(file)
      }} />
    <button type="button" disabled={disabled} onClick={() => fileInput.current?.click()}>
      <Paperclip size={17}/>{busy ? 'Сохраняем…' : fileName ? 'Заменить ТЗ' : 'Прикрепить ТЗ'}
    </button>
    {fileName ? <><strong title={fileName}>{fileName}</strong>
      <button type="button" aria-label="Удалить ТЗ" disabled={disabled} onClick={() => void replace()}><X size={16}/></button></>
      : <small>PDF, DOC, DOCX, TXT до 10 МБ</small>}
    {draft.warning && <small role="status">{draft.warning}</small>}
    {(errors.attachment || errors.root) && <small role="alert">{errors.attachment?.message || errors.root?.message}</small>}
  </section>
  return {register, submit, errors, selected: Math.max(0, segments.indexOf(segment)), disabled, attachmentField, segments}
}

export function ViewerRequest() {
  const {register, submit, errors, disabled, attachmentField} = useRequest(true)
  return <form className="fields customer-card" method="post" onSubmit={submit}>
    <label className="field">На каком этапе вы сейчас?
      <select aria-label="На каком этапе вы сейчас?" {...register('segment')} aria-invalid={!!errors.segment}>
        <option value="">Выберите вариант</option>
        {segments.map(value => <option key={value}>{value}</option>)}
      </select>
      {errors.segment && <small className="form-error" role="alert">{errors.segment.message}</small>}
    </label>
    <label className="field">Опишите задачу
      <textarea aria-label="Опишите задачу" {...register('problem')} maxLength={3000} aria-invalid={!!errors.problem}/>
      {errors.problem && <small className="form-error" role="alert">{errors.problem.message}</small>}
    </label>
    {attachmentField}
    <div className="next-actions"><button className="primary" disabled={disabled}>Отправить</button></div>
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

