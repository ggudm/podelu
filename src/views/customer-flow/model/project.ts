import { caseExamples as examples, publicProfile, type DemoState } from '@/entities/session'
import { approved, snapshot, text, type Customer } from './specification'

export const list = (c: Customer, key: string) => Array.isArray(c[key]) ? c[key] : []

function profile(account: NonNullable<ReturnType<typeof publicProfile>>, c: Customer) {
  const sample = examples[account.identity]
  const query = [c.problem, c.goal, c.scope, c.notes, c.areas].join(' ').toLowerCase()
  const entries = account.cases.map(({title,summary,photos}) => ({title,summary,photos,outcome:'',demo:false}))
  if (sample) entries.push({photos:[account.identity],title:sample.title, summary:sample.summary, outcome:sample.outcome, demo:true})
  const skills = [...new Set([...(sample?.skills ?? []),...account.skills])]
  const matches = skills.filter(skill => query.includes(skill.toLowerCase()))
  const hits = sample?.keywords.filter(word => word.test(query)).length ?? 0
  const related = entries.find(entry => entry.title?.toLowerCase().split(/\s+/).some(word => word.length > 4 && query.includes(word)))
  const featured = related || entries[0]
  const reasons: string[] = []
  if (matches.length) reasons.push('Под задачу подходят навыки команды — ' + matches.join(', ') + '.')
  if (!matches.length && hits && sample) reasons.push(sample.summary)
  else if (!matches.length && related) reasons.push('У команды есть опыт по вашей задаче — «' + related.title + '».')
  if (!reasons.length) reasons.push(skills.length ? 'Смежный опыт — ' + skills.slice(0,2).join(', ') + '. Уточните соответствие требованиям на встрече.' : 'Компания прошла проверку. Совпадений по опыту пока нет.')
  const details = [account.format, account.workMode, account.region, account.industries].flat().filter(Boolean).join(' · ')
  return {id:account.identity, name:account.company, about:account.about || sample?.about || '', details,
    score:hits * 3 + matches.length * 2 + Number(!!related), reasons, skills, entries, featured,
    directions:[...new Set([...account.directions,...(sample?.skills ?? [])])],
    technologies:account.technologies,level:account.level,results:account.results, useExamples:account.useExamples}
}

export type Candidate = ReturnType<typeof profile>

export function candidates(state: DemoState) {
  return Object.values(state.accounts).flatMap(account => {
    const visible = publicProfile(account)
    return visible ? [profile(visible,state.customer)] : []
  }).sort((a,b) => b.score - a.score)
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

export function send(state: DemoState, ids: string[]) {
  const c = state.customer
  if (!approved(c) || c.chosenTeam) return
  const id = text(c,'draftId') || crypto.randomUUID()
  c.draftId = id
  const available = candidates(state)
  const failed: string[] = []
  const {price,time} = terms(c)
  const letter = text(c,'letter').trim()
  for (const recipient of new Set(ids)) {
    if (state.invites.some(invite => invite.id === id && invite.recipient === recipient)) continue
    const team = available.find(team => team.id === recipient)
    if (!team) { failed.push(recipient); continue }
    const invite: Invitation = {
      id, recipient, customerName:text(c,'company'), createdAt:new Date().toISOString(), scale:text(c,'scale'), version:text(c,'version') || '1', status:'Новое', title:(text(c,'problem') || 'Новый проект').slice(0,100),
      industry:text(c,'industry'), problem:text(c,'problem'), summary:text(c,'scope'), notes:text(c,'notes'),letter,
      spec:snapshot(c) + '\n\nЖелаемые условия\nБюджет — ' + price + '\nСрок — ' + time,
      budget:Number(c.priceMax || c.priceMin) || undefined,
      weeks:Number(c.weeksMax || c.weeksMin) || undefined,
    }
    state.invites.push(invite)
    c['team:' + recipient] = team.name
    c['seen:' + recipient] = invite.status
  }
  c.sent = state.invites.filter(i => i.id === id).map(i => i.recipient)
  c.failed = failed
  c.picked = [...new Set([...list(c,'picked').filter(item => !ids.includes(item) && !c.sent.includes(item)), ...failed])]
  if (!c.picked.length) c.letter = ''
}
