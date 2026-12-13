import {test,expect} from '@playwright/test'

test('B7 · напоминание, нет базы, закрытый отчёт заказчика и проверка',async ({page}) => {
  test.setTimeout(60000)
  await page.goto('/customer/dashboard?demo=1')
  await page.getByRole('link',{name:'Мои проекты · 12'}).click()
  await page.getByRole('region',{name:'Список проектов'}).getByText('Цифровая приёмка товара').click()
  await expect(page.getByText('Кейс опубликован',{exact:true})).toBeVisible()
  await page.evaluate(() => {
    const key = 'podelu-product-demo-v1-showcase'
    const state = JSON.parse(localStorage.getItem(key)!)
    const p = state.accounts[state.active].projects['mayak-6']
    delete p.metricsStatus
    delete p.metrics
    p.published = false
    Object.assign(p.terms,{baseline:'',plan:'Нет данных',date:'2025-01-01',nda:'yes'})
    localStorage.setItem(key,JSON.stringify(state))
  })
  await page.goto('/contractor/notifications?demo=1')
  await expect(page.getByText('Пора измерить результат')).toBeVisible()
  await page.goto('/customer/notifications?demo=1')
  await page.getByText('Пора измерить результат').click()
  await expect(page.getByText(/Без исходного значения/)).toBeVisible()
  const button = (name:string) => page.getByRole('button',{name,exact:true})
  await button('Отправить на проверку').click()
  await expect(page.locator('input[name=measured]:invalid')).toHaveCount(1)
  await page.getByLabel('Итоговый замер, мин',{exact:true}).fill('0')
  await page.getByLabel('Второй итоговый замер, шт.').fill('0')
  await page.getByLabel('Период замера').fill('Декабрь')
  await page.getByLabel('Фактические затраты, ₽').fill('200')
  await page.getByLabel('Эффект внедрения').fill('Нет данных для сравнения')
  await page.getByLabel('Подтверждающий материал').fill('Закрытый источник')
  await page.getByLabel('Приложить доказательство').setInputFiles({name:'отчёт.txt',mimeType:'text/plain',buffer:Buffer.from('test')})
  await button('Отправить на проверку').click()
  await expect(page.getByText('На проверке',{exact:true})).toBeVisible()
  await page.goto('/contractor/curator?demo=1')
  await expect(button('Скачать · отчёт.txt')).toBeVisible()
  await button('Подтвердить замер').click()
  await expect(page.getByText(/Публикация закрыта/)).toBeVisible()
  await page.goto('/contractor/results?demo=1')
  await expect(page.getByText(/Публикация закрыта/)).toBeVisible()
  await expect(button('Опубликовать замеры')).toHaveCount(0)
  await page.goto('/contractor/public?demo=1')
  await expect(page.getByText('Публичный профиль').first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/Закрытый источник|отчёт.txt|Время операции/)
})
