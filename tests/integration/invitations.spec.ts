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
    notes: customer.notes, budget: 150000, weeks: 4}
  expect(invites).toHaveLength(2)
  expect(invites).toEqual(expect.arrayContaining([
    expect.objectContaining({...common, recipient: 'contour', status: 'В обсуждении'}),
    expect.objectContaining({...common, recipient: 'metric', status: 'Отклонено'}),
  ]))
})
