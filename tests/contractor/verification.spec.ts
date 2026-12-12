import {test,expect,type Page} from '@playwright/test'

async function open(page:Page,viewer=false) {
  await page.goto(viewer ? '/viewer/provider-verification' : '/contractor/verification')
  await page.evaluate(key => {
    localStorage.setItem(key,JSON.stringify({active:'test',orderId:'demo-crm',accounts:{
      test:{identity:'test',company:'Север',name:'Тестовый представитель',verification:'none',
        profile:{},legal:{},cases:[],threads:{},projects:{},responses:{}}
    }}))
  },viewer ? 'podelu-next-demo-v1' : 'podelu-product-demo-v1')
  await page.reload()
  await expect(page.getByLabel('Юридический статус')).toBeVisible()
}
const button = (page:Page,name:string) => page.getByRole('button',{name,exact:true})
const send = (page:Page) => button(page,'Отправить на проверку').click()

test('B2 · юрлицо, возврат, отказ, повторная подача, приостановка и восстановление',async ({page,context}) => {
  await open(page)
  await page.getByLabel('Юридический статус').selectOption('Юридическое лицо')
  await button(page,'Подставить пример по ИНН').click()
  await page.getByLabel('ИНН',{exact:true}).fill('7701234561')
  await send(page)
  await expect(page.locator('form [role=alert]')).toContainText('контрольные')
  await page.getByLabel('ИНН',{exact:true}).fill('7701234560')
  await page.getByLabel('Сумма коммерческих').fill('1500000')
  await page.getByLabel('Выполняли работы').check()
  await page.getByLabel('ИНН другого').fill('7707083893')
  await page.getByLabel('Связь с другим').fill('Совместный проект')
  await button(page,'Сохранить черновик').click()
  await page.reload()
  await expect(page.getByLabel('Связь с другим')).toHaveValue('Совместный проект')
  await send(page)
  await expect(page.getByText('Анкета отправлена на проверку')).toBeVisible()
  await expect(button(page,'Допустить')).toHaveCount(0)
  const manager = await context.newPage()
  await manager.goto('/contractor/review')
  await expect(manager.getByText(/Сумма кейсов превышает/)).toBeVisible()
  await expect(manager.getByText('Совместный проект')).toBeVisible()
  await button(manager,'Отказать').click()
  await expect(manager.getByText('Укажите причину решения для исполнителя')).toBeVisible()
  for (const action of ['Запросить уточнение','Отказать']) {
    await manager.getByLabel('Комментарий исполнителю').fill(action+' · причина')
    await button(manager,action).click()
    await expect(page.getByRole('status').first()).toContainText(action+' · причина')
    await send(page)
    await expect(page.getByText('Анкета отправлена на проверку')).toBeVisible()
  }
  await button(manager,'Допустить').click()
  await expect(page.getByText('Проверка пройдена')).toBeVisible()
  await manager.getByLabel('Комментарий исполнителю').fill('Проверяем полномочия')
  await button(manager,'Приостановить допуск').click()
  await expect(page.getByText('Отклики временно недоступны')).toBeVisible()
  await page.goto('/contractor/response')
  await expect(page.getByText('Допуск приостановлен')).toBeVisible()
  await manager.reload()
  await button(manager,'Восстановить допуск').click()
  await page.goto('/contractor/verification')
  await expect(page.getByText('Проверка пройдена')).toBeVisible()
  await expect(page.locator('ol li')).toHaveCount(8)
})

for (const type of ['ИП','Самозанятый','Физлицо без специального статуса']) {
  test('B2 · '+type,async ({page}) => {
    await open(page,true)
    await page.getByLabel('Юридический статус').selectOption(type)
    if (type.startsWith('Физлицо')) {
      await button(page,'Сохранить данные').click()
      await expect(page.getByText('Данные сохранены')).toBeVisible()
      await page.goto('/viewer/provider-review')
      await expect(page.getByText('Нет анкет для проверки')).toBeVisible()
      return
    }
    await button(page,'Подставить пример по ИНН').click()
    await send(page)
    await expect(page.getByText('Анкета отправлена на проверку')).toBeVisible()
    await page.goto('/viewer/provider-review')
    await button(page,'Допустить').click()
    await page.goto('/viewer/provider-verification')
    await expect(page.getByText('Проверка пройдена')).toBeVisible()
    await page.goto('/contractor/verification')
    await expect(page.getByText('Войти по телефону')).toBeVisible()
  })
}
