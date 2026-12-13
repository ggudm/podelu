// @role исполнитель
'use client'

import { ChevronDown } from '@/shared/ui/icons'
import { SelectField } from '@/shared/ui/select-field'
import { Upload } from '@/shared/ui/upload'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { providerCatalog } from '@/entities/order'
import { useDemo, type PortfolioCase } from '@/entities/session'
import { useNavigate } from '@/shared/routing/navigation'
import { Button } from '@/shared/ui/kit'
import { discardRemoved, documents, fileError, history, kinds, labels, problem, readDocument, storeDocuments, summary, type Files, type Slot } from '../model/cases'
import { Action, Card, Frame } from './cabinet'
import { DocumentLink } from './case-details'
import ui from './cabinet.module.css'
import s from './cases.module.css'

export function CaseEditor({item}:{item?:PortfolioCase}) {
  const {account,update} = useDemo()
  const navigate = useNavigate()
  const [files,setFiles] = useState<Files>(item?.documents ?? {})
  const [uploads,setUploads] = useState<Partial<Record<Slot,File>>>({})
  const [fileErrors,setFileErrors] = useState<Partial<Record<Slot,string>>>({})
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const {register,control,getValues} = useForm<Record<string,string>>({defaultValues:{
    type:kinds[0],task:item?.fields.summary ?? '',...item?.fields,
  }})
  const values = useWatch({control})
  const [nda,setNda] = useState(item?.fields.nda === 'yes')
  const commercial = values.type === kinds[0]
  const feedback = item?.history?.at(-1)?.note
  if (item?.status === 'На проверке') return <Frame title="Кейс на проверке">
    <Card title={item.fields.title}><p>Дождитесь решения менеджера.</p><Action to="provider-portfolio">К портфолио</Action></Card>
  </Frame>

  function changeFile(slot:Slot,file?:File) {
    setError('')
    setFileErrors(old => ({...old,[slot]:undefined}))
    setUploads(old => ({...old,[slot]:file}))
    setFiles(old => ({...old,[slot]:file ? {name:file.name,id:''} : undefined}))
  }

  async function save(review:boolean) {
    if (!account || busy) return
    const fields:Record<string,string> = Object.fromEntries(Object.entries(getValues()).map(([k,v]) => [k,v?.trim() ?? '']))
    fields.nda = nda ? 'yes' : ''
    fields.summary = summary(fields)
    if (!commercial) for (const key of ['price','entity','entityRelation','contract','evidence']) delete fields[key]
    const selected = commercial ? files : {}
    const message = review && ((commercial && (fileErrors.contract || fileErrors.evidence)) || problem(fields,selected))
    if (message) {setError(message);return}
    setBusy(true)
    setError('')
    try {
      for (const slot of documents) {
        const file = selected[slot]
        if (review && file?.id && !await readDocument(file.id)) {
          setError('Повторно приложите файл «'+file.name+'»')
          return
        }
      }
      const stored = await storeDocuments(selected,commercial ? uploads : {})
      let saved = false
      update(draft => {
        const target = draft.active && draft.accounts[draft.active]
        if (!target || target.identity !== account.identity) return
        const current = target.cases.find(c => c.id === item?.id)
        if (current?.status === 'На проверке' || current?.status !== item?.status ||
          current?.history?.length !== item?.history?.length) return
        const status = review ? 'На проверке' : 'Черновик'
        const entry = {id:item?.id ?? crypto.randomUUID(),fields,documents:stored,status,history:history(current,status)}
        target.cases = [entry,...target.cases.filter(c => c.id !== entry.id)]
        delete draft.editCase
        saved = true
      })
      if (!saved) {
        await discardRemoved(stored,item?.documents ?? {})
        setError('Кейс изменился в другой вкладке. Откройте его заново.')
        return
      }
      await discardRemoved(item?.documents ?? {},stored).catch(() => setError('Не удалось очистить старые файлы'))
      navigate('provider-portfolio')
    } catch {setError('Не удалось сохранить файлы. Проверьте доступ к хранилищу браузера.')}
    finally {setBusy(false)}
  }

  const examples:Record<string,string> = {
    title:'Автоматизация обработки заказов', period:'Март — июнь 2026', role:'Разработка и интеграция',
    task:'Какую задачу поставил заказчик?', solution:'Что изменили в работе команды?',
    stack:'TypeScript, PostgreSQL, 1С', result:'Сократили время обработки заявки с 30 до 5 минут',
    price:'450000', entity:'ООО «Маяк»', entityRelation:'Например, выполняли разработку как субподрядчик',
  }
  function input(key:keyof typeof labels,long=false) {
    return <label className="field" key={key}><span>{labels[key]}</span>{long
      ? <textarea rows={3} placeholder={examples[key]} {...register(key)}/>
      : <input placeholder={examples[key]} inputMode={key === 'price' ? 'numeric' : 'text'} {...register(key)}/>}</label>
  }

  return <Frame title={item ? 'Редактировать кейс' : 'Добавить кейс'}>
    {feedback && <div className={ui.orderNote}><strong>Комментарий менеджера</strong><p>{feedback}</p></div>}
    <form onSubmit={e => {e.preventDefault();void save(false)}}>
      <h2>О проекте</h2>
      <div className={s.pair}>
        <label className="field"><span>Тип кейса</span><SelectField {...register('type')}>{kinds.map(k => <option key={k}>{k}</option>)}</SelectField></label>
        <label className="field"><span>Отрасль</span><SelectField {...register('industry')}><option value="">Выберите отрасль</option>
          {providerCatalog.industries.map(k => <option key={k}>{k}</option>)}</SelectField></label>
      </div>
      {input('title')}
      <div className={s.pair}>{input('period')}{input('role')}</div>
      {input('task',true)}{input('solution',true)}{input('stack')}{input('result',true)}
      {commercial ? <>
        <h2>Подтверждение работы</h2>
        <p>Только для проверки менеджером. Используйте тестовые файлы PDF, PNG или JPEG до 10 МБ каждый. Они сохраняются в этом браузере.</p>
        {input('price')}
        <details open={!!values.entity}><summary><ChevronDown size={16}/>Работали через другое юрлицо</summary>
          {input('entity')}{input('entityRelation')}</details>
        {documents.map(slot => <div className={s.document} key={slot}>
          <label className="field"><span>{labels[slot]}</span>
            <Upload accept=".pdf,.png,.jpg,.jpeg" onChange={e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              const issue = fileError(file)
              if (issue) {setFileErrors(old => ({...old,[slot]:issue}));return}
              changeFile(slot,file)
            }}/></label>
          {fileErrors[slot] && <div className={ui.actions}><span role="alert">{fileErrors[slot]}</span>
            <Button variant="outline" onClick={() => setFileErrors(old => ({...old,[slot]:undefined}))}>Отменить выбор</Button>
          </div>}
          {files[slot] && <div className={ui.actions}>
            {files[slot].id ? <DocumentLink file={files[slot]}/> : <span>{files[slot].name}</span>}
            <Button variant="outline" onClick={() => changeFile(slot)}>Удалить файл</Button>
          </div>}
        </div>)}
      </> : <p>Для учебного, личного или волонтёрского проекта договор и стоимость не нужны.</p>}
      <label className={s.check}><input type="checkbox" checked={nda} onChange={e => setNda(e.target.checked)}/>Закрытый кейс под NDA</label>
      <div className={ui.orderNote}>
        <strong>Что увидит заказчик после подтверждения</strong>
        {nda ? <p>Кейс полностью скрыт из профиля и выбора для отклика.</p> : <>
          <h3>{values.title || 'Название проекта'}</h3><p>{summary(values as Record<string,string>) || 'Здесь появится описание проекта.'}</p>
        </>}
      </div>
      {item?.status === 'Подтверждён' && <p>После сохранения кейс исчезнет из публичного профиля до повторной проверки.</p>}
      {error && <p role="alert">{error}</p>}
      <div className={ui.actions}>
        <Button disabled={busy} onClick={() => save(true)}>Отправить на проверку</Button>
        <Button disabled={busy} type="submit" variant="outline">Сохранить черновик</Button>
        <Action to="provider-portfolio">Отмена</Action>
      </div>
    </form>
  </Frame>
}
