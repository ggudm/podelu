import { approved, snapshot, text, type Customer } from './specification'
import { terms, type Candidate } from './project'

type Offer = {
  industry:string; kind:string; technology:string; letter:string
  quote?:{price:number; weeks:number; fixed:boolean}
}

export const offers:Record<string,Offer> = {
  contour:{industry:'Медицина',kind:'Автоматизация',technology:'Битрикс24',
    letter:'Сначала подключим один канал и проверим маршрутизацию заявок вместе с менеджерами.',
    quote:{price:480000,weeks:8,fixed:false}},
  metric:{industry:'Торговля',kind:'Аналитика',technology:'1С',
    letter:'Начнём с проверки выгрузок. Передадим инструкции и проведём обучение для вашей команды.',
    quote:{price:320000,weeks:6,fixed:true}},
  studio:{industry:'Дистрибуция',kind:'Веб-сервис',technology:'React',
    letter:'Какие роли пользователей и внешние системы нужно поддержать? После уточнения сможем оценить проект.'},
}

export const emptyFilters = {query:'',industry:'',kind:'',skill:'',technology:'',budget:'',weeks:''}

export function matches(team:Candidate, filters:typeof emptyFilters) {
  const entry = offers[team.id]
  const haystack = [team.name,team.about,...team.skills,...team.entries.map(e => e.title),
    entry?.industry,entry?.technology,entry?.kind].join(' ').toLowerCase()
  return filters.query.trim().toLowerCase().split(/\s+/).every(word => haystack.includes(word))
    && (!filters.industry || entry?.industry === filters.industry)
    && (!filters.kind || entry?.kind === filters.kind)
    && (!filters.technology || entry?.technology === filters.technology || team.technologies.includes(filters.technology))
    && (!filters.skill || team.skills.includes(filters.skill))
    && (!filters.budget || (entry?.quote && entry.quote.price <= Number(filters.budget)))
    && (!filters.weeks || (entry?.quote && entry.quote.weeks <= Number(filters.weeks)))
}

export function listing(c:Customer) {
  const {price,time} = terms(c)
  const context = [text(c,'industry'),text(c,'scale')].filter(Boolean).join(' · ')
  return [text(c,'problem'),snapshot({...c,context:context || 'Профиль скрыт'}),
    text(c,'notes') && 'Примечания\n' + text(c,'notes'),price + ' · ' + time].filter(Boolean).join('\n\n')
}

export function isPublished(c:Customer) {
  return approved(c) && !!c.publishedAt && c.listing === listing(c)
}

export function winner(c:Customer) {
  return text(c,'chosenTeam')
}
