import {test,expect} from '@playwright/test'

for (const viewer of [false,true]) {
  test('Профиль и настройки заказчика · '+(viewer?'карта':'продукт'),async ({page}) => {
    const prefix = viewer ? '/viewer/client-' : '/customer/'
    await page.goto(prefix+'chat?demo=1')
    const view = viewer ? page.locator('#product') : page.locator('main.product')
    await expect(view.getByRole('navigation',{name:'Собеседники'})).toBeVisible()
    await view.getByRole('link',{name:'Профиль',exact:true}).click()
    await expect(page).toHaveURL(new RegExp(prefix+'profile$'))
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await view.getByText('Изменить личные данные').click()
    await view.getByLabel('ФИО').fill('Анна Иванова')
    await view.getByLabel('Рабочая почта').fill('anna@example.com')
    await view.getByText('Сохранить данные').click()
    await view.getByText('Изменить компанию').click()
    await view.getByLabel('Название компании').fill('Новая компания')
    await view.getByText('Сохранить компанию').click()
    await expect(view.getByText('Новая компания',{exact:true})).toBeVisible()
    await page.reload()
    await expect(view.getByText('Анна Иванова')).toBeVisible()
    await expect(view.getByText('anna@example.com')).toBeVisible()
    await expect(view.getByText('Новая компания',{exact:true})).toBeVisible()
    await view.getByRole('link',{name:'Настройки',exact:true}).click()
    await expect(page).toHaveURL(new RegExp(prefix+'settings$'))
    const toggle = view.getByRole('switch',{name:'Счётчик уведомлений'})
    await toggle.click()
    await page.reload()
    await expect(toggle).not.toBeChecked()
    await page.goto(prefix+'review?demo=1')
    await expect(view.getByText('Новая компания',{exact:true})).toHaveCount(0)
  })
}
