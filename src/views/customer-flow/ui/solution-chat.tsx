// @role заказчик
'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, MessageCircle, ChevronDown } from '@/shared/ui/icons'
import { assess, pairs, savePairs, type Customer } from '../model/specification'
import { list } from '../model/project'
import s from './solution-chat.module.css'

type Pair = ReturnType<typeof pairs>[number]
type Mode = 'solution' | 'problem' | 'target'
const fields = ['problem','cause','target','solution','reason','ai'] as const
const labels = ['Проблема','Причина','Цель','Решение','Обоснование','ИИ']
const prompts = ['Начать с минимальной версии', 'Предложить вариант без ИИ', 'Добавить интеграцию с 1С']

function suggest(c:Customer, pair:Pair, mode:Mode, prompt:string):Pair {
  if (mode === 'problem' || !pair.problem) return {...pair,problem:prompt,...assess(prompt,c)}
  if (mode === 'target' || !pair.target) return {...pair,target:prompt,reason:'Проверим эффект на пилоте по указанному результату и сравним его с исходными данными.'}
  if (/без ии|убрать ии|исключить ии/i.test(prompt)) return {...pair,ai:'Не требуется',
    solution:'Настроить обработку по заданным правилам, с ручной проверкой исключений. Начать с процесса «' + pair.problem + '».',
    reason:'Правила можно проверить на контрольной выборке без обучения модели.'}
  if (/минимальн|пилот|mvp/i.test(prompt)) return {...pair,
    solution:'Запустить пилот для одной команды. Проверить сценарий «' + pair.problem + '» на реальных примерах, затем расширить охват.',
    reason:'Малый объём первой версии позволит проверить результат до масштабирования.'}
  if (/1с|1c/i.test(prompt)) return pair.solution.includes('Настроить обмен с 1С') ? pair : {...pair,
    solution:pair.solution + ' Настроить обмен с 1С и журнал ошибок синхронизации.',
    reason:'Синхронизация с учётной системой позволит избежать повторного ввода данных.'}
  return {...pair,solution:pair.solution + ' На этапе проектирования учесть пожелание «' + prompt + '».',
    reason:'Проверить дополнительное условие на пилоте вместе с основным сценарием.'}
}

export function SolutionChat({c,index,apply,close}:{
  c:Customer; index:number; apply:(patch:Customer)=>void; close:()=>void
}) {
  const pair = pairs(c)[index]
  const key = 'chat:' + index
  const history = list(c,key)
  const [mode,choose] = useState<Mode>(!pair.problem ? 'problem' : !pair.target ? 'target' : 'solution')
  const [input,type] = useState('')
  const [proposal,preview] = useState<{request:string; next:Pair}>()
  const chat = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    chat.current?.scrollIntoView({block:'end', behavior:'instant'})
  },[proposal])
  const changes = proposal ? fields.flatMap((field,i) =>
    proposal.next[field] === pair[field] ? [] : [labels[i] + ' · ' + proposal.next[field]]
  ) : []
  const label = mode === 'problem' ? 'В чём на самом деле проблема?' : mode === 'target' ? 'Какой результат нужен?' : 'Что изменить в решении?'
  function request(value:string) {
    if (!value.trim()) return
    preview({request:value.trim(),next:suggest(c,pair,mode,value.trim())})
    type('')
  }
  return <section ref={chat} className={s.chat} aria-label="Чат по диагностике">
    <strong><MessageCircle size={18}/>Уточнение диагностики</strong>
    <small>Демочат. Ответы формируются по шаблонам. Изменения применятся после проверки.</small>
    {history.length > 0 && <details><summary><ChevronDown size={16}/>История уточнений</summary>{history.map((line,i) => <p key={i}>{line}</p>)}</details>}
    {!proposal ? <>
      <div className={s.modes}>{(['solution','problem','target'] as const).map((id,i) =>
        <button key={id} aria-pressed={mode === id} onClick={() => {choose(id);type('')}}>{['Решение','Проблема','Цель'][i]}</button>)}</div>
      {mode === 'solution' && <div className={s.prompts}>{prompts.map(prompt =>
        <button key={prompt} onClick={() => request(prompt)}>{prompt}</button>)}</div>}
      <form onSubmit={e => {e.preventDefault();request(input)}}>
        <textarea autoFocus aria-label={label} placeholder={label} maxLength={1000} value={input} onChange={e => type(e.target.value)}
          onKeyDown={e => {if(e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();request(input)}}}/>
        <button type="submit" aria-label="Отправить уточнение" disabled={!input.trim()}><ArrowUp size={19}/></button>
      </form>
    </> : <div className={s.preview} aria-live="polite">
      <p>{proposal.request}</p>
      <strong>{changes.length ? 'Предлагаю обновить диагностику' : 'Это уже учтено. Уточните запрос.'}</strong>
      {changes.map(change => <p key={change}>{change}</p>)}
      <div className={s.modes}>
        <button disabled={!changes.length} onClick={() => {
          const next = pairs(c)
          next[index] = proposal.next
          apply({...savePairs(next), [key]:[...history,'Вы · ' + proposal.request,'ПоДелу · ' + changes.join(' · ')]})
        }}>Применить изменения</button>
        <button onClick={() => {type(proposal.request);preview(undefined)}}>Уточнить</button>
      </div>
    </div>}
    <button className={s.cancel} onClick={close}>Отмена</button>
  </section>
}
