import {expect,test,type Page} from '@playwright/test'

const button = (p:Page,name:string) => p.getByRole('button',{name,exact:true})
async function act(p:Page,name:string,note?:string) {
  await button(p,name).click()
  if (note) await p.locator('textarea[name=note]').fill(note)
  if (name === 'Перенести срок') {
    await p.getByLabel('Новая дата сдачи').fill('2028-03-15')
    await p.getByLabel('Ответственная сторона').selectOption('contractor')
  }
  await button(p,'Подтвердить действие').click()
  await expect(button(p,'Подтвердить действие')).toBeHidden()
}

test.beforeEach(async ({page}) => {
  await page.goto('/customer/dashboard?demo=1')
  await page.getByRole('link',{name:'Мои проекты · 12'}).click()
  await page.getByRole('region',{name:'Список проектов'}).getByText('Контроль доставок').click()
  await expect(button(page,'Перенести срок')).toBeVisible()
})

test('Перенос, доработка и однократный расчёт',async ({page,context}) => {
  test.setTimeout(60000)
  const team = await context.newPage()
  await team.goto('/contractor/work?demo=1')
  await act(team,'Перенести срок','Перенос интеграции')
  await act(page,'Подтвердить запрос')
  await expect(team.getByText('15.03.2028',{exact:true})).toBeVisible()
  await act(team,'Передать результат на приёмку','Версия 1')
  await expect(button(team,'Принять результат')).toHaveCount(0)
  await act(page,'Запросить доработку','Исправьте экспорт')
  await act(team,'Повторно передать результат','Экспорт исправлен')
  await act(page,'Принять результат')
  await act(page,'Подтвердить расчёт')
  await page.reload()
  await expect(page.getByText('Выплачено',{exact:true})).toBeVisible()
  await expect(button(page,'Подтвердить расчёт')).toHaveCount(0)
})

test('Спор останавливает сделку до решения куратора',async ({page}) => {
  await act(page,'Открыть спор','Результат не передан')
  await page.goto('/contractor/work?demo=1')
  await expect(page.getByText('Открыт спор',{exact:true})).toBeVisible()
  await expect(button(page,'Передать результат на приёмку')).toHaveCount(0)
  await page.goto('/contractor/curator?demo=1')
  await act(page,'Отменить с возвратом','Подтверждено отсутствие результата')
  await page.goto('/customer/dashboard?demo=1')
  await expect(page.getByText('Возвращено',{exact:true})).toBeVisible()
})
