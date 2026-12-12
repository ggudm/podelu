import { expect, test } from '@playwright/test'

const brief = {name: 'brief.txt', mimeType: 'text/plain', buffer: Buffer.from('Brief')}

test('нужен явный выбор, при смене сегмента и перезагрузке запрос сохраняется', async ({page}) => {
  await page.goto('/customer')
  const form = page.locator('#request')
  const send = form.getByRole('button', {name: 'Отправить'})
  await expect(send).toBeEnabled()
  const text = form.getByRole('textbox')
  await expect(form.locator(':checked')).toHaveCount(0)
  await expect(text).toHaveAttribute('placeholder', /своими словами/)
  await text.fill('Теряем время на отчёты')
  await send.click()
  await expect(form.getByRole('alert')).toHaveText('Выберите вашу ситуацию')
  for (const [name, hint] of [
    ['Ищу решение', /заявки теряются/],
    ['Знаю, что нужно', /решение хотите/],
    ['Ищу точки роста', /Расскажите о компании/],
  ] as const) {
    await form.getByLabel(name).check()
    await expect(text).toHaveAttribute('placeholder', hint)
    await expect(text).toHaveValue('Теряем время на отчёты')
    await expect(form.getByRole('alert')).toHaveCount(0)
  }
  await page.reload()
  await expect(form.getByLabel('Ищу точки роста')).toBeChecked()
  await expect(text).toHaveValue('Теряем время на отчёты')
  await send.click()
  await expect(page).toHaveURL(/customer\/login$/)
})

test('неудачная замена не теряет старое ТЗ и не отправляет его молча', async ({page}) => {
  await page.goto('/concept')
  const form = page.locator('#request')
  const send = form.getByRole('button', {name: 'Отправить'})
  await expect(send).toBeEnabled()
  await form.getByLabel('Ищу решение').check()
  const file = form.locator('input[type=file]')
  await file.setInputFiles(brief)
  await expect(form.getByText(brief.name)).toBeVisible()
  await file.setInputFiles({...brief, buffer: Buffer.alloc(0)})
  await expect(form.getByText('Файл пуст')).toBeVisible()
  await expect(send).toBeDisabled()
  await form.getByText('Оставить прежний файл').click()
  await expect(form.getByText(brief.name)).toBeVisible()
  await file.setInputFiles({...brief, buffer: Buffer.alloc(10 * 1024 * 1024 + 1)})
  await expect(form.getByText(/превышает 10 МБ/)).toBeVisible()
  await file.setInputFiles({...brief, name: 'updated.txt', buffer: Buffer.from('Updated')})
  await expect(form.getByText('updated.txt')).toBeVisible()
  await expect(form.getByRole('alert')).toHaveCount(0)
  await page.reload()
  await expect(form.getByText('updated.txt')).toBeVisible()
  await send.click()
  await expect(page).toHaveURL(/customer\/login$/)
})

test('после сбоя записи можно повторить прикрепление без выбора файла заново', async ({page}) => {
  await page.addInitScript(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value, key) {
      if (value instanceof File) {
        IDBObjectStore.prototype.put = put
        throw new DOMException('Недостаточно места', 'QuotaExceededError')
      }
      return put.call(this, value, key)
    }
  })
  await page.goto('/viewer/home-client')
  const view = page.locator('#product')
  await expect(view.getByText('Прикрепить ТЗ')).toBeEnabled()
  await view.locator('select[name=segment]').selectOption({index:3})
  await view.locator('input[type=file]').setInputFiles(brief)
  await expect(view.getByText(/Не удалось обновить вложение/)).toBeVisible()
  await view.getByRole('button', {name:'Повторить'}).click()
  await expect(view.getByText(brief.name)).toBeVisible()
  await view.getByRole('button', {name:'Отправить', exact:true}).click()
  await expect(page).toHaveURL(/viewer\/client-login$/)
})

test('на десктопе заявка видна без прокрутки и текст не перекрывает кнопку', async ({page}) => {
  await page.goto('/customer')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[1280,720], [1366,768], [1440,900], [1920,850]]) {
    await page.setViewportSize({width, height})
    await expect(page.locator('#request button[type=submit]')).toBeInViewport({ratio:1})
    const copy = await page.locator('h1 + p').boundingBox()
    const link = await page.getByRole('link', {name:'Описать задачу', exact:true}).boundingBox()
    expect(copy!.y + copy!.height).toBeLessThan(link!.y)
  }
})
