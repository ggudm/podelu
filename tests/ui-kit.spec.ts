import { expect, test } from '@playwright/test'

test('Темы, состояния и управление с клавиатуры', async ({page}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/ui-kit', {waitUntil:'networkidle'})
  const button = (name: string) => page.getByRole('button',{name,exact:true})
  await button('Тёмная тема').click()
  await expect(page.getByRole('main')).toHaveAttribute('data-pd-theme','dark')
  await button('LG').click()
  await expect(button('LG')).toHaveAttribute('aria-pressed','true')
  await expect(button('Отправляем')).toBeDisabled()
  await expect(button('Недоступно')).toBeDisabled()
  await button('CRM').click()
  await expect(button('CRM')).toHaveAttribute('aria-pressed','false')
  for (const name of ['Открыть окно','Боковая панель']) {
    await button(name).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(button(name)).toBeFocused()
  }
  await button('Команда').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button('Команда')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(button('Подсказка')).toBeFocused()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('tab',{name:'Задача'}).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tabpanel')).toContainText('Пилот')
  await button('Приёмка').click()
  await expect(button('Приёмка')).toHaveAttribute('aria-expanded','true')
  await button('Уведомление').click()
  await expect(button('Закрыть уведомление')).toBeVisible()
  await button('Закрыть уведомление').click()
  expect(errors).toEqual([])
})

test('Серверная разметка и ширина экрана', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false})
  await page.goto('/ui-kit')
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
  for (const width of [320,390,768,1024,1280,1440,1920]) {
    await page.setViewportSize({width,height:900})
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width)
  }
  await page.close()
})

test('Цвета, уменьшенное движение и контур главной', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/ui-kit', {waitUntil:'networkidle'})
  await page.getByRole('button',{name:/Действие.*pd-brand/}).click()
  await expect(page.getByText('Действие · #624DCC скопирован')).toBeVisible()
  await page.getByRole('button',{name:'Повторить движение'}).click()
  await expect(page.locator('#geometry i').last()).toHaveCSS('transition-duration','0s')
  await page.goto('/concept')
  const cut = page.getByRole('link',{name:'Описать задачу',exact:true}).locator('..')
  expect(await cut.evaluate(node => getComputedStyle(node,'::before').clipPath)).toContain('shape(')
})
