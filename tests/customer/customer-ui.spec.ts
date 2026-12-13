import { expect, test } from '@playwright/test'

test('Примеры запросов сохраняют введённый текст и меняют порядок кейсов', async ({page}) => {
  await page.goto('/customer')
  const prompt = page.getByLabel('Опишите задачу')
  await prompt.fill('Три магазина.')
  await page.getByRole('button',{name:'Отчёты о продажах'}).click()
  await expect(prompt).toHaveValue(/^Три магазина\.\s+Нужен дашборд/)
  await expect(page.getByRole('radio',{name:'Знаю, что нужно'})).toBeChecked()
  await expect(page.locator('#cases article').first()).toContainText('15 минут вместо 4 часов')
  await expect(page.locator('#how li')).toHaveCount(3)
  await page.getByRole('button',{name:'Отправить',exact:true}).click()
  await expect(page).toHaveURL(/customer\/login$/)
})

test('Код телефона заполняет четыре ячейки, допускает вставку и замену цифры', async ({page}) => {
  await page.goto('/viewer/client-code?demo=1&preview=1')
  const input = page.getByLabel('Код подтверждения',{exact:true})
  const cells = page.locator('input[autocomplete=one-time-code] ~ span')
  await expect(cells).toHaveCount(4)
  await input.fill('12')
  await expect(cells).toHaveText(['1','2','',''])
  await expect(cells.nth(2)).toHaveAttribute('data-active','true')
  await input.fill('12-94')
  await expect(cells).toHaveText(['1','2','9','4'])
  await input.click({position:{x:205,y:20}})
  await page.keyboard.press('3')
  await expect(input).toHaveValue('1234')
})

test('Диагностика, подбор и сокращённая карточка биржи', async ({page}) => {
  await page.goto('/customer/review?demo=1')
  const panels = page.locator('section').filter({has:page.getByRole('heading',{level:2,name:/^(Профиль бизнеса|Результат диагностики)$/})})
  const heights = () => panels.evaluateAll(nodes => nodes.filter(el => el.querySelector(':scope > h2')).map(el => el.clientHeight))
  await expect.poll(heights).toHaveLength(2)
  await expect.poll(async () => new Set(await heights()).size).toBe(1)
  await page.getByRole('button',{name:'Уточнить в чате'}).click()
  await expect.poll(async () => new Set(await heights()).size).toBe(1)
  await page.goto('/customer/match?demo=1')
  await expect(page.getByRole('heading',{level:1,name:'Рекомендованные подрядчики'})).toBeVisible()
  await expect(page.getByRole('meter').first()).toHaveAttribute('aria-valuenow',/^[0-9]+$/)
  await page.goto('/customer/exchange?demo=1#catalog')
  const team = page.locator('article').filter({hasText:'Студия «Север»'}).first()
  await expect(team).not.toContainText('PostgreSQL')
  await team.getByRole('button',{name:/Все направления/}).click()
  await expect(page.getByRole('dialog')).toContainText('Аналитика данных')
})

test('Выбор ответа сохраняет квадратные размеры до и после нажатия', async ({page}) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({width, height:800})
    for (const [step, type] of [['priority','radio'], ['areas','checkbox']]) {
      await page.goto('/customer/brief?demo=1#'+step)
      const input = page.locator('input[type='+type+']').first()
      await expect(input).toBeVisible()
      await expect(input).toHaveCSS('border-radius', type === 'radio' ? '50%' : '5px')
      const size = () => input.evaluate(el => [el.offsetWidth, el.offsetHeight])
      expect(await size()).toEqual([18,18])
      await input.check()
      await expect(input).toBeChecked()
      expect(await size()).toEqual([18,18])
    }
  }
})
