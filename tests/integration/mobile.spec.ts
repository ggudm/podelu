import {test, expect} from '@playwright/test'

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true})

for(const role of ['customer','contractor']){
  test('Мобильное меню, фильтры и диалоги · '+role,async({page})=>{
    await page.goto('/'+role+(role==='customer'?'/exchange':'/market')+'?demo=1')
    const filters=page.getByRole('button',{name:'Фильтры',exact:true})
    await filters.tap()
    await expect(page.getByRole('combobox').first()).toBeVisible()
    await filters.tap()
    await expect(page.getByRole('combobox').first()).toBeHidden()
    const menu=page.getByRole('button',{name:'Открыть меню'})
    await menu.tap()
    const nav=page.getByRole('navigation',{name:'Разделы продукта'})
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(nav).toBeHidden()
    await menu.tap()
    await nav.getByRole('link',{name:/Сообщения/}).tap()
    await page.getByRole('button',{name:/Все диалоги/}).tap()
    const list=page.getByRole('navigation',{name:'Собеседники'})
    await list.getByRole('link').nth(1).tap()
    await expect(list).toBeHidden()
    await expect(page.getByRole('log')).toBeVisible()
    await page.setViewportSize({width:1280,height:900})
    await expect(nav).toBeVisible()
    await expect(menu).toBeHidden()
  })
}
