import {test,expect,type Page} from '@playwright/test'

const key = 'podelu-product-demo-v1'
const button = (page:Page,name:string) => page.getByRole('button',{name,exact:true})
const field = (page:Page,name:string) => page.getByLabel(name,{exact:true})
test.setTimeout(90000)

async function open(page:Page) {
  await page.goto('/contractor')
  await page.evaluate(key => {
    const order = {id:'job',version:'3',title:'Сверка данных',industry:'Услуги',problem:'Ошибки',
      summary:'Новый отчёт',spec:'ТЗ для проверки',budget:500000,weeks:8}
    localStorage.setItem(key,JSON.stringify({
      active:'a',orderId:'job',selections:{job:'team'},
      customer:{draftId:'job',version:'3',approval:'3',chosenTeam:'team',chosenName:'Север',problem:order.problem,scope:order.summary},
      accounts:{a:{identity:'team',company:'Север',name:'Тест',verification:'approved',profile:{},legal:{},cases:[],
        projects:{},threads:{job:[]},orders:{job:order},responses:{job:{status:'Исполнитель выбран',
          fields:{amount:'450000',weeks:'6',pricing:'Фиксированная'}}}}}
    }))
  },key)
  await page.goto('/contractor/external')
  await expect(button(page,'Отправить договорённость')).toBeVisible()
  const client = await page.context().newPage()
  await client.goto('/customer/exchange#replies')
  await expect(button(client,'Внешняя сделка')).toBeVisible()
  return client
}

test('B5 · встречные условия, отказ, уточнение и завершение внешней сделки',async ({page}) => {
  const client = await open(page)
  await button(client,'Внешняя сделка').click()
  await button(client,'Отправить договорённость').click()
  await expect(button(client,'Подтвердить договорённость')).toHaveCount(0)
  await button(page,'Предложить встречные условия').click()
  await field(page,'Стоимость, ₽').fill('420000')
  await button(page,'Отправить новую версию').click()
  await button(client,'Запросить изменения').click()
  await expect(client.getByText('Укажите причину решения')).toBeVisible()
  await client.getByLabel('Комментарий к изменению').fill('Нужен срок пять недель')
  await button(client,'Запросить изменения').click()
  await expect(page.getByText('Нужен срок пять недель',{exact:true})).toBeVisible()
  await button(page,'Подготовить новую версию').click()
  await field(page,'Срок, недель').fill('5')
  await button(page,'Отправить новую версию').click()
  await client.getByLabel('Комментарий к изменению').fill('Бюджет сократился')
  await button(client,'Отказаться').click()
  await expect(page.getByText('Бюджет сократился',{exact:true})).toBeVisible()
  await button(page,'Подготовить новую версию').click()
  await field(page,'Стоимость, ₽').fill('390000')
  await button(page,'Отправить новую версию').click()
  await button(client,'Подтвердить договорённость').click()
  await expect(page.getByText('Обе стороны подтвердили версию 4')).toBeVisible()
  await page.reload()
  await page.getByText('История условий · 4').click()
  await expect(page.getByText(/Версия 2 · Исполнитель · 420000/)).toBeVisible()
  await button(page,'Запросить завершение').click()
  await expect(button(page,'Подтвердить завершение')).toHaveCount(0)
  await button(client,'Подтвердить завершение').click()
  await button(page,'Добавить коммерческий кейс').click()
  await expect(field(page,'Стоимость вашей части работ, ₽')).toHaveValue('390000')
  await page.goto('/contractor/portfolio')
  await expect(page.getByText(/Принято безопасных сделок: 0/)).toBeVisible()
  await page.goto('/contractor/offer')
  await expect(page.getByText('Выбрана внешняя сделка')).toBeVisible()
})

test('B5 · два одновременных предложения создают одну версию',async ({page}) => {
  const client = await open(page)
  await button(client,'Внешняя сделка').click()
  await Promise.all([page,client].map(p => p.evaluate(() => {
    const button = Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Отправить договорённость')
    button?.click()
  })))
  await expect(page.getByText('Версия 1 · Оффер отправлен')).toBeVisible()
  await expect(client.getByText('Версия 1 · Оффер отправлен')).toBeVisible()
  const project = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).accounts.a.projects.job,key)
  expect(project.versions).toHaveLength(1)
  expect(project.agreement.accepted).toBeUndefined()
})
