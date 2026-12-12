import type { Candidate } from './project'

// A6 fixtures contain only public case details. S4 will supply verified results.
type Result = {
  title:string
  summary:string
  outcome:string
  delivery:string
  impact:1 | -1
}

const examples:Partial<Record<string,Result>> = {
  metric:{
    title:'Сверка продаж для сети магазинов',
    summary:'Команда связала данные касс и склада. За четыре недели после запуска заказчик повторно замерил время ежедневной сверки.',
    outcome:'Сверка занимает 20 минут вместо 90. Цель — не более 30 минут.',
    delivery:'Сдано в срок, без споров',
    impact:1,
  },
  studio:{
    title:'Оформление заявки в кабинете партнёра',
    summary:'После обновления формы заказчик сравнил время заполнения за два месяца до и после запуска.',
    outcome:'Среднее время выросло с 4 до 6 минут. Цель — сократить до 3 минут.',
    delivery:'Сдано на неделю позже, без споров',
    impact:-1,
  },
}

export function rankTeams(teams:Candidate[], withHistory:boolean) {
  // One adjustment per team. History alone cannot promote an unrelated team.
  const positions = teams.map((team,index) => {
    const result = examples[team.id]
    const adjustment = result && team.score > 0 ? result.impact * 2 : 0
    return {team,result,adjustment,base:index+1,score:team.score+adjustment}
  })
  const ranked = [...positions].sort((a,b) => b.score-a.score)
  const ranks = new Map(ranked.map((item,i) => [item.team.id,i+1]))
  return (withHistory ? ranked : positions).map(({team,...history}) => ({
    ...team, history:{...history, rank:ranks.get(team.id)!, withHistory},
  }))
}

export type Recommendation = ReturnType<typeof rankTeams>[number]
