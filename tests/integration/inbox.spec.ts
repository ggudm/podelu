import {expect,test} from '@playwright/test'

test.setTimeout(90000)

for (const role of ['customer','contractor']) {
  test(role+' · отдельные страницы и выбор собеседника',async ({page}) => {
    await page.goto('/'+role+'/chat?demo=1')
    const contacts = page.getByRole('navigation',{name:'Собеседники'})
    await expect(contacts.getByRole('link')).toHaveCount(4)
    const search = contacts.getByRole('searchbox')
    const customer = role === 'customer'
    await search.fill(customer ? 'Метричное' : 'Линия')
    await expect(contacts.getByRole('link')).toHaveCount(1)
    await contacts.getByRole('link').click()
    await expect(page.getByRole('log')).toContainText(customer ? 'Сколько сотрудников' : 'пример отчёта')
    await page.reload()
    await expect(page.getByRole('log')).toContainText(customer ? 'Сколько сотрудников' : 'пример отчёта')
    await contacts.getByRole('link',{name:customer ? /Север/ : /Маяк/}).click()
    await page.getByRole('combobox',{name:'Проект'}).selectOption('mayak-2')
    await expect(page.getByRole('log')).toContainText('Аналитика продаж по регионам')
    await page.getByRole('textbox',{name:/Сообщение/}).fill('Согласовать этап пилота')
    await page.getByRole('button',{name:customer ? 'Отправить сообщение' : 'Отправить',exact:true}).click()
    await expect(page.getByRole('log')).toContainText('Согласовать этап пилота')
    await page.getByRole('combobox',{name:'Проект'}).selectOption('mayak-1')
    await expect(page.getByRole('log')).not.toContainText('Согласовать этап пилота')
    const nav = page.getByRole('navigation',{name:'Разделы продукта'})
    const header = page.locator('header').filter({has:page.getByLabel('Открыть уведомления')})
    if (!customer) {
      await expect(nav.getByRole('link',{name:/^(Уведомления|Профиль)$/})).toHaveCount(0)
      await header.getByRole('link',{name:'Профиль',exact:true}).click()
      await expect(page).toHaveURL(/contractor\/profile$/)
    }
    await header.getByRole('link',{name:'Открыть уведомления'}).click()
    await expect(page).toHaveURL(new RegExp(role+'/notifications$'))
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.getByRole('button',{name:'Отметить прочитанным'}).first().click()
    await page.getByRole('button',{name:'Прочитать все'}).click()
    await page.reload()
    await page.getByRole('button',{name:'Непрочитанные · 0'}).click()
    await expect(page.getByText('Всё прочитано')).toBeVisible()
    await nav.getByRole('link',{name:/Избранное/}).click()
    await expect(page).toHaveURL(new RegExp(role+'/favorites$'))
    const cards = page.getByRole('article')
    await expect(cards).toHaveCount(customer ? 2 : 3)
    await cards.first().getByRole('button',{name:'Убрать из избранного'}).click()
    await page.reload()
    await expect(cards).toHaveCount(customer ? 1 : 2)
    if (!customer) {
      await nav.getByRole('link',{name:'Заказы',exact:true}).click()
      await page.getByRole('button',{name:'В избранное',exact:true}).first().click()
      await nav.getByRole('link',{name:'Избранное'}).click()
      await expect(cards).toHaveCount(3)
    }
  })
}
