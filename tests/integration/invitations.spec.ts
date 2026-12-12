import { expect, test } from '@playwright/test'

test('одно ТЗ, два адресата и независимые решения команд', async ({page}) => {
  const key = 'podelu-product-demo-v1'
  const customer = {
    draftId: 'demo-pair', problem: 'Теряются заявки', industry: 'Услуги',
    goal: 'Не терять обращения', scope: 'Внедрить CRM', acceptance: 'Сверить заявки',
    notes: 'Нужен импорт', priceMax: '150000', weeksMax: '4',
  }
  await page.goto('/customer')
  await page.evaluate(({key, customer}) => localStorage.setItem(key, JSON.stringify({customer})), {key, customer})
  await page.goto('/customer/match')
  const click = (name: string) => page.getByRole('button', {name, exact:true}).click()
  await page.getByLabel('ООО «Контур Процессов»').check()
  await page.getByLabel('ООО «Метричное»').check()
  await click('Продолжить на бирже')
  await page.getByLabel('Сопроводительное письмо').fill('Покажите похожие проекты')
  await click('Отправить предложение')
  await expect(page.getByText('Предложение отправлено', {exact:true})).toHaveCount(2)

  async function inbox(phone: string) {
    await page.goto('/contractor/login')
    await page.getByLabel('Номер телефона').fill(phone)
    await click('Получить код')
    await page.getByLabel('Код подтверждения').fill('1234')
    await click('Подтвердить')
    await page.getByRole('link', {name:/Предложения сотрудничества/}).click()
    await expect(page).toHaveURL(/contractor\/invites$/)
  }
  await inbox('79000000001')
  await click('Открыть приглашение')
  await expect(page.getByText('Письмо заказчика · Покажите похожие проекты')).toBeVisible()
  await click('Обсудить предложение')
  await expect(page).toHaveURL(/contractor\/chat$/)
  await inbox('79000000002')
  await click('Открыть приглашение')
  await click('Отклонить предложение')
  await expect(page).toHaveURL(/contractor\/invites$/)
  await inbox('79000000003')
  await expect(page.getByText('Пока нет предложений')).toBeVisible()
  const invites = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).invites, key)
  const common = {id: customer.draftId, spec: expect.stringContaining(customer.scope),
    notes: customer.notes, letter:'Покажите похожие проекты', version:'1', budget: 150000, weeks: 4}
  expect(invites).toHaveLength(2)
  expect(invites).toEqual(expect.arrayContaining([
    expect.objectContaining({...common, recipient: 'contour', status: 'В обсуждении',history:['Новое','В обсуждении']}),
    expect.objectContaining({...common, recipient: 'metric', status: 'Отклонено',history:['Новое','Отклонено']}),
  ]))
})

test('S2 · публичные поля профиля и кейсов',async ({page})=>{
  await page.goto('/customer')
  await page.evaluate(()=>{
    localStorage.setItem('podelu-product-demo-v1',JSON.stringify({
      customer:{draftId:'example',version:'2',approval:'2',problem:'Запрос'},
      accounts:{demo:{identity:'team',company:'Лаборатория',verification:'approved',
        profile:{region:'Скрытый регион',hideRegion:'yes',workMode:'Удалённо',email:'private@example.org'},
        legal:{inn:'Закрытый ИНН'},projects:{},responses:{},threads:{},cases:[
          {id:'1',status:'Подтверждён',fields:{title:'Открытый кейс',summary:'Результат проекта',evidence:'Закрытый документ'}},
          {id:'2',status:'Подтверждён',fields:{title:'Закрытый кейс',nda:'yes'}},
          {id:'3',status:'На проверке',fields:{title:'Сырой кейс'}}
        ]}}
    }))
  })
  await page.goto('/customer/match')
  await page.locator('#team-team').getByText('Открыть профиль').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Удалённо')
  await expect(dialog).not.toContainText(/Скрытый регион|private@example|Закрытый|Сырой/)
  await dialog.getByText('Открытый кейс').click()
  await expect(dialog).toContainText('Результат проекта')
  await expect(dialog).not.toContainText('Закрытый документ')
})
