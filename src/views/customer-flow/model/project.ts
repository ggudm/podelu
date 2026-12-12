import { publicResult, type Account, type DemoState } from '@/entities/session'
import { approved, snapshot, text, type Customer } from './specification'

type Example = {
  about: string
  skills: string[]
  title: string
  summary: string
  outcome: string
  keywords: RegExp[]
}

const examples: Record<string, Example> = {
  contour: {
    about: 'Объединяют обращения из разных каналов и автоматизируют работу отдела продаж.',
    skills: ['CRM', 'Интеграции', 'Автоматизация продаж'],
    title: 'Единая очередь заявок для сети клиник',
    summary: 'Подключили телефонию, почту и формы сайта к CRM. Каждое обращение получает ответственного и срок ответа.',
    outcome: 'Время первого ответа сократилось с 45 до 12 минут.',
    keywords: [/заявк/i, /crm|срм/i, /продаж/i, /клиент|обращен/i],
  },
  metric: {
    about: 'Собирают управленческую отчётность из учётных систем и настраивают аналитику.',
    skills: ['BI', 'Хранилища данных', 'Отчётность'],
    title: 'Панель выручки для розничной сети',
    summary: 'Объединили выгрузки из касс и 1С. Руководители видят ежедневную выручку по каждому магазину.',
    outcome: 'Подготовка отчёта занимает 15 минут вместо 4 часов.',
    keywords: [/отч[её]т/i, /данн/i, /аналит|дашборд/i, /выручк|метрик/i],
  },
  studio: {
    about: 'Проектируют веб-сервисы и личные кабинеты для компаний и их партнёров.',
    skills: ['Веб-разработка', 'UX/UI', 'B2B-порталы'],
    title: 'Кабинет поставщика для дистрибьютора',
    summary: 'Дали поставщикам доступ к заказам, документам и статусам поставок через единый портал.',
    outcome: 'На 32% меньше обращений о статусе поставки.',
    keywords: [/портал/i, /сайт|веб/i, /кабинет/i, /поставщик/i],
  },
}

export const list = (c: Customer, key: string) => Array.isArray(c[key]) ? c[key] : []

function profile(account: Account, c: Customer) {
  const sample = examples[account.identity]
  const query = [c.problem, c.goal, c.scope, c.notes, c.areas].join(' ').toLowerCase()
  const entries = account.cases.filter(entry => entry.status === 'Подтверждён' && entry.fields.nda !== 'yes')
    .map(({fields}) => ({title: fields.title, summary: fields.summary, outcome: '', demo: false}))
  if (sample) entries.push({title:sample.title, summary:sample.summary, outcome:sample.outcome, demo:true})
  const skills = [...new Set([...(sample?.skills ?? []),
    ...['services','technologies','solutions'].flatMap(key => account.profile[key] || [])])]
  const matches = skills.filter(skill => query.includes(skill.toLowerCase()))
  const hits = sample?.keywords.filter(word => word.test(query)).length ?? 0
  const related = entries.find(entry => entry.title?.toLowerCase().split(/\s+/).some(word => word.length > 4 && query.includes(word)))
  const featured = related || entries[0]
  const reasons: string[] = []
  if (matches.length) reasons.push('Для вашей задачи у команды есть компетенции в области ' + matches.join(', ') + '.')
  if (featured && (hits || related)) reasons.push('Похожая задача в кейсе «' + featured.title + '».')
  if (!reasons.length) reasons.push(skills.length ? 'Смежный опыт — ' + skills.slice(0,2).join(', ') + '. Уточните соответствие требованиям на встрече.' : 'Компания прошла проверку. Совпадений по опыту пока нет.')
  const projects = Object.values(account.projects).filter(p => p.kind === 'safe' && p.status === 'Принят')
  const results = projects.flatMap(p => {
    const result = publicResult(p)
    return result ? [result] : []
  })
  return {id:account.identity, name:account.company, about:String(account.profile.about || sample?.about || ''),
    score:hits * 3 + matches.length * 2 + Number(!!related), reasons, skills, entries, featured,
    results, useExamples:!projects.length}
}

export type Candidate = ReturnType<typeof profile>

export function candidates(state: DemoState) {
  return Object.values(state.accounts).filter(a => a.verification === 'approved' && a.company)
    .map(a => profile(a,state.customer)).sort((a,b) => b.score - a.score)
}

function range(min: string, max: string, unit: string) {
  const format = (n: string) => Number(n).toLocaleString('ru-RU')
  if (!min && !max) return 'По договорённости'
  const value = min && max ? format(min) + '–' + format(max) : min ? 'от ' + format(min) : 'до ' + format(max)
  return value + ' ' + unit
}

export function terms(c: Customer) {
  return {price:range(text(c,'priceMin'),text(c,'priceMax'),'₽'), time:range(text(c,'weeksMin'),text(c,'weeksMax'),'нед.')}
}

type Invitation = DemoState['invites'][number]
export const historyKey = (id: string) => 'updates:' + id

export function send(state: DemoState, ids: string[]) {
  const c = state.customer
  if (!approved(c) || c.chosenTeam) return
  const id = text(c,'draftId') || crypto.randomUUID()
  c.draftId = id
  const available = candidates(state)
  const failed: string[] = []
  const {price,time} = terms(c)
  const letter = text(c,'letter').trim()
  const notes = [text(c,'notes'), letter && 'Письмо заказчика — ' + letter].filter(Boolean).join('\n\n')
  for (const recipient of new Set(ids)) {
    if (state.invites.some(invite => invite.id === id && invite.recipient === recipient)) continue
    const team = available.find(team => team.id === recipient)
    if (!team) { failed.push(recipient); continue }
    const invite: Invitation = {
      id, recipient, version:text(c,'version'), status:'Новое', title:(text(c,'problem') || 'Новый проект').slice(0,100),
      industry:text(c,'industry'), problem:text(c,'problem'), summary:text(c,'scope'), notes,
      spec:snapshot(c) + '\n\nЖелаемые условия\nБюджет — ' + price + '\nСрок — ' + time,
      budget:Number(c.priceMax || c.priceMin) || undefined,
      weeks:Number(c.weeksMax || c.weeksMin) || undefined,
    }
    state.invites.push(invite)
    c['team:' + recipient] = team.name
    c[historyKey(recipient)] = [invite.status]
    c['seen:' + recipient] = invite.status
  }
  c.sent = state.invites.filter(i => i.id === id).map(i => i.recipient)
  c.failed = failed
  c.picked = [...new Set([...list(c,'picked').filter(item => !ids.includes(item) && !c.sent.includes(item)), ...failed])]
  if (!c.picked.length) c.letter = ''
}
