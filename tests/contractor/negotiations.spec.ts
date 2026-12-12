import {test,expect,type Page} from '@playwright/test'

test.setTimeout(90000)
const key = 'podelu-product-demo-v1'
const btn = (page:Page,name:string) => page.getByRole('button',{name,exact:true})

async function prepare(page:Page,verification='approved') {
  await page.goto('/customer')
  await page.evaluate(({key,verification}) => {
    const order = {id:'work',version:'1',title:'Интеграция телефонии',industry:'Услуги',problem:'Входящие',
      summary:'Подключить CRM',spec:'Описание проекта',status:'Новое',budget:800000,weeks:8,recipient:'team'}
    localStorage.setItem(key,JSON.stringify({
      customer:{draftId:'work',version:'1',approval:'1',problem:order.title,scope:order.summary,industry:order.industry},
      active:'test',orderId:'work',invites:[order],accounts:{test:{
        company:'Команда Тест',name:'Представитель',identity:'team',verification,profile:{},legal:{},
        responses:{},threads:{},projects:{},cases:[
          {id:'1',status:'Подтверждён',fields:{title:'Телефония'}},
          {id:'2',status:'Подтверждён',fields:{title:'Автоматизация'}},
          {id:'3',status:'Подтверждён',fields:{title:'Скрытый заказ',nda:'yes'}},
          {id:'4',status:'Черновик',fields:{title:'Новая работа'}}
        ]
      }}
    }))
  },{key,verification})
}

test('B4 · вложения в обе стороны, уточнение и история повторной оценки',async ({page,context}) => {
  await prepare(page)
  await page.goto('/contractor/order')
  await btn(page,'Обсудить предложение').click()
  const attach = (p:Page,name:string) => p.getByLabel('Прикрепить файл').setInputFiles({
    name,mimeType:'text/plain',buffer:Buffer.from('Демонстрация '+name)
  })
  await attach(page,'bad.bin')
  await btn(page,'Отправить').click()
  await expect(page.getByText(/Выберите непустой/)).toBeVisible()
  await attach(page,'question.txt')
  await btn(page,'Отправить').click()
  await expect(page.getByRole('log')).toContainText('question.txt')
  const customer = await context.newPage()
  await customer.goto('/customer/exchange#replies')
  await expect(customer.getByText('Запрос уточнения')).toBeVisible()
  await expect(btn(customer,'Выбрать исполнителя')).toHaveCount(0)
  const download = customer.waitForEvent('download')
  await customer.getByRole('button',{name:/Скачать question.txt/}).click()
  expect((await download).suggestedFilename()).toBe('question.txt')
  await attach(customer,'answer.txt')
  await customer.getByLabel(/Сообщение для/).fill('Проверьте пример')
  await btn(customer,'Отправить сообщение').click()
  await expect(page.getByRole('log')).toContainText('Проверьте пример')
  await page.reload()
  await expect(page.getByRole('log')).toContainText('answer.txt')
  await page.getByRole('link',{name:'Предложить условия'}).click()
  await expect(page.getByText(/Скрытый заказ|Новая работа/)).toHaveCount(0)
  await page.getByLabel('Телефония',{exact:true}).check()
  await page.getByLabel('Автоматизация',{exact:true}).check()
  async function offer(amount:string) {
    await page.getByLabel('Тип стоимости').selectOption('Предварительная')
    await page.getByLabel('Стоимость, ₽').fill(amount)
    await page.getByLabel('Срок реализации, недель').fill('4')
    await btn(page,'Отправить предложение').click()
    await expect(page.getByText('Отправлен',{exact:true})).toBeVisible()
  }
  await offer('230000')
  await expect(customer.getByText(/Кейсы · Телефония, Автоматизация/)).toBeVisible()
  await btn(customer,'Взять на рассмотрение').click()
  await expect(page.getByText('На рассмотрении',{exact:true})).toBeVisible()
  await btn(page,'Отозвать').click()
  await expect(customer.getByText('Отозван',{exact:true})).toBeVisible()
  await page.goto('/contractor/response')
  await offer('270000')
  await expect(page.getByText(/270\s000 ₽/)).toBeVisible()
  await customer.reload()
  await customer.getByText(/История условий/).click()
  const history = customer.locator('details[open] ol')
  await expect(history).toContainText(/230\s000 ₽/)
  await expect(history).toContainText(/270\s000 ₽/)
  await expect(history).toContainText('Отозван')
})

test('B4 · закрытая заявка, ограничения допуска и фильтры',async ({page}) => {
  await prepare(page,'pending')
  await page.goto('/contractor/response')
  await expect(page.getByText('Заказ недоступен')).toBeVisible()
  await page.goto('/contractor/market')
  await expect(page.getByText('Интеграция телефонии')).toHaveCount(0)
  await page.getByLabel('Поиск по заказам').fill('очередь')
  await page.locator('select[name=industry]').selectOption('Услуги')
  await page.locator('select[name=technology]').selectOption('Битрикс24')
  await page.getByText('Ещё фильтры').click()
  await page.locator('select[name=service]').selectOption('Интеграция')
  await page.locator('select[name=solution]').selectOption('CRM-система')
  await page.locator('[name=weeks]').fill('6')
  await page.locator('[name=budget]').fill('349999')
  await expect(page.getByText('Заказы не найдены')).toBeVisible()
  await page.locator('[name=budget]').fill('350000')
  await expect(page.getByText('Единая очередь входящих заявок')).toBeVisible()
  await btn(page,'Сбросить фильтры').click()
  await expect(page.getByText('Дашборд для ежедневной отчётности')).toBeVisible()
})
