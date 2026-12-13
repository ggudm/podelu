// @role исполнитель
'use client'

import { CaseGallery, photoKey } from '@/shared/ui/case-gallery'
import { ChevronDown } from '@/shared/ui/icons'
import { SelectField } from '@/shared/ui/select-field'
import { Upload } from '@/shared/ui/upload'
import { delMany } from 'idb-keyval'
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
  const [photos,setPhotos] = useState<{id:string;file?:File}[]>(() => (item?.photos ?? []).map(id => ({id})))
  const [loadingPhotos,setLoadingPhotos] = useState(false)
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

  async function addPhotos(files:File[]) {
    if (!files.length) return
    setError('')
    if (photos.length + files.length > 6) return setError('В кейс можно добавить до 6 фото.')
    setLoadingPhotos(true)
    try {
      for (const file of files) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10*1024*1024)
          return setError('Выберите PNG, JPEG или WebP до 10 МБ каждый.')
        const bitmap = await createImageBitmap(file)
        bitmap.close()
      }
      const added = files.map(file => ({id:crypto.randomUUID(),file}))
      setPhotos(previous => [...previous,...added])
    } catch {setError('Не удалось открыть изображение. Выберите другой файл.')}
    finally {setLoadingPhotos(false)}
  }

  function changeFile(slot:Slot,file?:File) {
    setError('')
    setFileErrors(old => ({...old,[slot]:undefined}))
    setUploads(old => ({...old,[slot]:file}))
    setFiles(old => ({...old,[slot]:file ? {name:file.name,id:''} : undefined}))
  }

  async function save(review:boolean) {
    if (!account || busy || loadingPhotos) return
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
      const additions = photos.flatMap(({id,file}):[string,File][] => file ? [[photoKey(id),file]] : [])
      const stored = await storeDocuments(selected,commercial ? uploads : {},additions)
      let saved = false
      update(draft => {
        const target = draft.active && draft.accounts[draft.active]
        if (!target || target.identity !== account.identity) return
        const current = target.cases.find(c => c.id === item?.id)
        if (current?.status === 'На проверке' || current?.status !== item?.status ||
          current?.history?.length !== item?.history?.length) return
        const status = review ? 'На проверке' : 'Черновик'
        const entry = {id:item?.id ?? crypto.randomUUID(),fields,photos:photos.map(photo => photo.id),documents:stored,status,history:history(current,status)}
        target.cases = [entry,...target.cases.filter(c => c.id !== entry.id)]
        delete draft.editCase
        saved = true
      })
      if (!saved) {
        await delMany(additions.map(([key]) => key))
        await discardRemoved(stored,item?.documents ?? {})
        setError('Кейс изменился в другой вкладке. Откройте его заново.')
        return
      }
      const removed = (item?.photos ?? []).filter(id => !photos.some(photo => photo.id === id))
      if (removed.length) await delMany(removed.map(photoKey))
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
      <h2>Фото и скриншоты работы</h2>
      <p>До 6 изображений в PNG, JPEG или WebP, до 10 МБ каждое. В демо они сохраняются в этом браузере.</p>
      <small>{nda ? 'Закрытый кейс виден только вам и менеджеру.' : 'После проверки фото появятся в открытом профиле. Скройте личные данные и добавляйте только разрешённые материалы.'}</small>
      <CaseGallery photos={photos} title={values.title || 'Пример работы'} remove={busy ? undefined : id => setPhotos(list => list.filter(photo => photo.id !== id))}/>
      {photos.length < 6 && <Upload aria-label="Добавить фото работы" multiple accept="image/jpeg,image/png,image/webp" disabled={busy || loadingPhotos}
        onChange={event => {
          void addPhotos(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}/>}
      {loadingPhotos && <span role="status">Проверяем изображения…</span>}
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
        <Button disabled={busy || loadingPhotos} onClick={() => save(true)}>Отправить на проверку</Button>
        <Button disabled={busy || loadingPhotos} type="submit" variant="outline">Сохранить черновик</Button>
        <Action to="provider-portfolio">Отмена</Action>
      </div>
    </form>
  </Frame>
}
