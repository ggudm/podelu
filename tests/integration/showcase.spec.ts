import { expect, test } from '@playwright/test'

test('Демо · вход без кода, связанные проекты и возврат к своей сессии',async ({page,context}) => {
  test.setTimeout(90000)
  const key = 'podelu-product-demo-v1'
  await page.goto('/customer/login')
  const original = JSON.stringify({active:'79000000002',customer:{draftId:'my-order',problem:'Обычная заявка'}})
  await page.evaluate(({key,original}) => localStorage.setItem(key,original),{key,original})
  await page.getByRole('link',{name:'Войти в демо · 12 заказов'}).click()
  const projects = page.getByRole('link',{name:'Мои проекты · 12'})
  await projects.click()
  const projectList = page.getByRole('region',{name:'Список проектов'})
  await expect(projectList.getByRole('button').filter({hasText:/₽/})).toHaveCount(12)
  await projectList.getByText('Аналитика продаж по регионам').click()
  await expect(page.getByText('Версия 1 · Оффер отправлен')).toBeVisible()
  const studio = await context.newPage()
  await studio.goto('/contractor/login')
  await studio.getByRole('link',{name:'Войти в демо · 16 кейсов'}).click()
  await expect(studio.getByText('Коммерческие работы · 13',{exact:true})).toBeVisible()
  await expect(studio.getByText('Некоммерческие работы · 3',{exact:true})).toBeVisible()
  await studio.getByRole('link',{name:'Публичный профиль'}).click()
  await expect(studio.getByText('Коммерческие работы · 11',{exact:true})).toBeVisible()
  await studio.goto('/contractor/offer')
  await expect(studio.getByText('Ожидаем ответа второй стороны.')).toBeVisible()
  await page.getByRole('button',{name:'Подтвердить оффер'}).click()
  await expect(studio.getByText('Обе стороны подтвердили версию 1')).toBeVisible()
  await projects.click()
  await projectList.getByText('Автоматизация обработки заказов').click()
  await expect(page.getByText('Отклики · 1')).toBeVisible()
  await page.reload()
  await projects.click()
  await projectList.getByText('Аналитика продаж по регионам').click()
  await expect(page.getByText('Обе стороны подтвердили версию 1')).toBeVisible()
  await page.getByRole('link',{name:'Профиль',exact:true}).click()
  await page.getByRole('link',{name:'Настройки',exact:true}).click()
  await page.getByText('Выйти из деморежима').click()
  await expect(page.getByText('Обычная заявка',{exact:true})).toBeVisible()
  expect(await page.evaluate(key => localStorage.getItem(key),key)).toBe(original)
})

test('Фильтры обеих ролей используют одну стрелку Hugeicons', async ({page}) => {
  for (const path of ['/contractor/market','/customer/exchange','/customer/projects']) {
    await page.goto(path+'?demo=1')
    const fields = page.locator('select:visible')
    await expect(fields.first()).toBeVisible()
    for (const field of await fields.all()) {
      await expect(field.locator('+ svg')).toBeVisible()
      await expect.poll(() => field.evaluate(node => getComputedStyle(node,'::picker-icon').display)).toBe('none')
    }
  }
})
