import { test, expect, type Page } from '@playwright/test'

const key = 'podelu-product-demo-v1'
async function start(page: Page, viewer = false) {
  await page.goto('/customer')
  await page.evaluate(({key, viewer}) => {
    const customer = {draftId:'project-4', approval:'2', version:'2', confirmed:'yes',
      problem:'Аналитика и отчёты', scope:'Свести данные в дашборд', goal:'Сократить время',
      acceptance:'На пилоте', priceMin:'120000',priceMax:'200000', weeksMax:'6', notes:'Есть выгрузка'}
    localStorage.setItem(viewer ? 'podelu-next-demo-v1' : key, JSON.stringify({customer}))
  }, {key,viewer})
  await page.goto(viewer ? '/viewer/client-match' : '/customer/match')
  await expect(page.getByRole('checkbox',{name:'ООО «Метричное»'})).toBeVisible()
}

async function approval(page: Page, allowed: boolean) {
  await page.evaluate(({key,allowed}) => {
    const state = JSON.parse(localStorage.getItem(key)!)
    state.accounts['79000000002'].verification = allowed ? 'approved' : 'pending'
    localStorage.setItem(key,JSON.stringify(state))
  },{key,allowed})
  await page.reload()
}

test('рейтинг, профиль и кейс без потери выбора в просмотрщике', async ({page}) => {
  await start(page,true)
  const view = page.locator('#product')
  const first = view.locator('article').first()
  await expect(first).toContainText('Метричное')
  await first.getByRole('checkbox').check()
  await first.getByText('Открыть профиль').click()
  const dialog = view.getByRole('dialog')
  await dialog.getByText('Панель выручки для розничной сети').click()
  await expect(dialog).toContainText('15 минут')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await page.reload()
  await expect(first.getByRole('checkbox')).toBeChecked()
  await view.getByText('Продолжить на бирже').click()
  await expect(page).toHaveURL(/viewer\/client-exchange$/)
  await view.getByText('Отправить предложение',{exact:true}).click()
  await expect(view.getByText('Предложение отправлено',{exact:true})).toBeVisible()
  await view.getByText('Главная заказчика',{exact:true}).click()
  await expect(page).toHaveURL(/viewer\/client-dashboard$/)
  await view.getByText('Открыть биржу',{exact:true}).click()
  await expect(page).toHaveURL(/viewer\/client-exchange$/)
})

test('частичная доставка, повтор только недоставленным и история каждого адресата', async ({page}) => {
  await start(page)
  await page.getByLabel('ООО «Контур Процессов»').check()
  await page.getByLabel('ООО «Метричное»').check()
  await page.getByText('Продолжить на бирже').click()
  await page.getByLabel('Сопроводительное письмо').fill('Обсудим в четверг?')
  await approval(page,false)
  await page.getByText('Отправить предложение',{exact:true}).click()
  await expect(page.locator('aside').getByRole('alert')).toContainText('Метричное')
  await expect(page.getByText('Предложение отправлено',{exact:true})).toHaveCount(1)
  await approval(page,true)
  await page.getByText('Повторить для недоставленных').click()
  await expect(page.getByText('Предложение отправлено',{exact:true})).toHaveCount(2)
  await expect(page).toHaveURL(/customer\/exchange#sent$/)
  const invites = await page.evaluate(key => {
    const state = JSON.parse(localStorage.getItem(key)!)
    state.invites[0].status='В обсуждении'
    state.invites[1].status='Отклонено'
    localStorage.setItem(key,JSON.stringify(state))
    return state.invites
  },key)
  expect(invites).toHaveLength(2)
  expect(invites[0].recipient).not.toBe(invites[1].recipient)
  for (const item of invites) {
    expect(item.spec).toContain('версия 2')
    expect(item.letter).toBe('Обсудим в четверг?')
    expect(item.version).toBe('2')
    expect(item.notes).toContain('Есть выгрузка')
  }
  await page.goto('/customer/dashboard')
  await expect(page.getByText(/Отметить прочитанным/)).toHaveCount(2)
  await page.getByText(/Отметить прочитанным/).first().click()
  await page.reload()
  await expect(page.getByText(/Отметить прочитанным/)).toHaveCount(1)
  await page.getByText('История и отправленное ТЗ').first().click()
  await expect(page.locator('ol').first()).toContainText('В обсуждении')
  await expect(page.locator('ol').first()).toContainText('Новое')
  await expect(page.getByText('Отклонено',{exact:true}).first()).toBeVisible()
})

test('скрытые кейсы и отсутствие допущенных команд',async ({page})=>{
  await start(page)
  await page.getByLabel('ООО «Метричное»').check()
  await page.evaluate(key=>{
    const state=JSON.parse(localStorage.getItem(key)!)
    state.accounts['79000000002'].cases = [
      {status:'Подтверждён',fields:{nda:'yes',title:'Закрытый проект'}},
      {status:'Черновик',fields:{title:'Черновой проект'}},
    ]
    localStorage.setItem(key,JSON.stringify(state))
  },key)
  await page.reload()
  await page.getByText('Открыть профиль').first().click()
  await expect(page.getByRole('dialog')).not.toContainText(/Закрытый проект|Черновой проект/)
  await page.evaluate(key=>{
    const state=JSON.parse(localStorage.getItem(key)!)
    state.accounts={}
    localStorage.setItem(key,JSON.stringify(state))
  },key)
  await page.reload()
  await expect(page.getByText('Проверенных команд пока нет')).toBeVisible()
  await page.getByRole('link',{name:'Вернуться к требованиям'}).click()
  await expect(page).toHaveURL(/customer\/review$/)
})

test('панель, избранное и выбор адресата работают независимо', async ({page}) => {
  await start(page)
  const first = page.locator('article').first()
  await expect(first.getByRole('meter')).toBeVisible()
  await first.getByRole('button',{name:'В избранное'}).click()
  await expect(first.getByRole('checkbox')).not.toBeChecked()
  await page.getByRole('link',{name:/Избранное · 1/}).click()
  await expect(page).toHaveURL(/customer\/favorites$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('article')).toContainText('Метричное')
  await page.getByRole('link',{name:'К карточке'}).click()
  await expect(page.getByRole('navigation',{name:'Разделы продукта'})).toBeVisible()
  await first.getByRole('checkbox').check()
  await page.reload()
  await expect(first.getByRole('checkbox')).toBeChecked()
  await expect(first.getByRole('button',{name:'В избранное'})).toHaveAttribute('aria-pressed','true')
  await page.getByRole('navigation',{name:'Разделы проекта'}).getByText('Предложения').click()
  await expect(page).toHaveURL(/customer\/exchange$/)
})

for (const viewer of [false,true]) {
  test('Меню остаётся в границах рабочей области — ' + (viewer ? 'просмотрщик' : 'продукт'), async ({page}) => {
    await start(page,viewer)
    const nav = page.getByRole('navigation',{name:'Разделы продукта'})
    const bounds = await page.evaluate(() => {
      const frame = document.querySelector('.next-viewer .product')
      const area = frame || document.scrollingElement!
      area.scrollTo({top:area.scrollHeight,behavior:'instant'})
      const rect = frame?.getBoundingClientRect()
      return {top:rect?.top ?? 0, bottom:rect?.bottom ?? innerHeight, scroll:area.scrollTop}
    })
    expect(bounds.scroll).toBeGreaterThan(0)
    await expect.poll(async () => {
      const box = (await nav.boundingBox())!
      return Math.abs(box.y + box.height - bounds.bottom)
    }).toBeLessThan(2)
    await expect(nav.getByText('Настройки')).toBeInViewport({ratio:1})
    await expect(nav.getByText('Новый проект')).toBeInViewport({ratio:1})
    expect((await nav.boundingBox())!.y).toBeGreaterThanOrEqual(bounds.top + 71)
    await expect(page.getByRole('button',{name:/Свернуть меню|Развернуть меню/})).toHaveCount(0)
    await page.getByRole('navigation',{name:'Разделы проекта'}).getByText('ТЗ',{exact:true}).click()
    await expect(page).toHaveURL(/spec$/)
    await expect(nav).toBeVisible()
  })
}

test('каталог без ТЗ, фильтры и сохранение выбора',async ({page})=>{
  await page.goto('/customer/match')
  await page.getByRole('searchbox').fill('выручки')
  await expect(page.locator('article')).toHaveCount(1)
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await start(page)
  await page.getByLabel('ООО «Метричное»').check()
  await page.getByText('Фильтры',{exact:true}).click()
  await page.getByLabel('Технология').selectOption('1С')
  await page.getByLabel('Срок до, недель').fill('5')
  await expect(page.getByText('Нет подходящих команд')).toBeVisible()
  await page.getByText('Сбросить фильтры').click()
  await expect(page.getByRole('checkbox',{name:'ООО «Метричное»'})).toBeChecked()
})

for (const viewer of [true,false]) {
  test('публикация, снятие и подтверждение выбора — ' + (viewer ? 'карта' : 'кабинет'),async ({page})=>{
    await start(page,viewer)
    const view = viewer ? page.locator('#product') : page.locator('.product')
    const click = (name:string) => view.getByRole('button',{name,exact:true}).click()
    await click('Продолжить на бирже')
    await expect(view.getByRole('heading',{name:'Биржа подрядчиков'})).toBeVisible()
    await view.getByRole('combobox',{name:'Отрасль'}).selectOption('Торговля')
    await expect(view.locator('article')).toHaveCount(1)
    await click('Смотреть профиль')
    await page.keyboard.press('Escape')
    await click('Выбрать')
    await view.getByLabel('Сопроводительное письмо').fill('Закрытое письмо')
    await view.getByRole('link',{name:'Отклики',exact:true}).click()
    await click('Опубликовать на бирже')
    const dialog = view.getByRole('dialog')
    await expect(dialog).toContainText('Есть выгрузка')
    await expect(dialog).not.toContainText('Закрытое письмо')
    await dialog.getByText('Отмена').click()
    await expect(view.getByText('Закрытый проект')).toBeVisible()
    await click('Опубликовать на бирже')
    await click('Подтвердить публикацию')
    await expect(view.getByText('Пока нет откликов от проверенных команд.')).toBeVisible()
    await click('Снять с публикации')
    await click('Снять задание')
    await expect(view.getByText('Запрос уточнения')).toHaveCount(0)
    await click('Опубликовать на бирже')
    await click('Подтвердить публикацию')
    await page.evaluate(key=>{
      const state = JSON.parse(localStorage.getItem(key)!)
      state.accounts['79000000002'].responses[state.customer.draftId] = {
        fields:{amount:'320000',weeks:'6',pricing:'Фиксированная'},status:'Отправлен'
      }
      localStorage.setItem(key,JSON.stringify(state))
    },viewer ? 'podelu-next-demo-v1' : key)
    await page.reload()
    await view.getByText('Выбрать исполнителя',{exact:true}).first().click()
    await click('Подтвердить выбор')
    await page.reload()
    await expect(view.getByText('Исполнитель выбран').first()).toBeVisible()
    await expect(view.getByText('Отправить предложение')).toHaveCount(0)
    await view.getByText('Главная заказчика').click()
    await expect(view.getByLabel('Публикация проекта')).toContainText('Метричное')
  })
}

test('личное приглашение не публикует ТЗ, новая версия требует нового согласия',async ({page})=>{
  await start(page)
  await page.getByLabel('ООО «Метричное»').check()
  await page.getByText('Продолжить на бирже').click()
  await page.getByText('Отправить предложение',{exact:true}).click()
  await page.getByRole('link',{name:'Отклики',exact:true}).click()
  await expect(page.getByText('Закрытый проект')).toBeVisible()
  await page.getByText('Опубликовать на бирже').click()
  await page.getByText('Подтвердить публикацию').click()
  await expect(page.getByText('Опубликовано на бирже')).toBeVisible()
  await page.evaluate(key=>{
    const state = JSON.parse(localStorage.getItem(key)!)
    Object.assign(state.customer,{version:'3',approval:'3',notes:'Новые примечания'})
    localStorage.setItem(key,JSON.stringify(state))
  },key)
  await page.reload()
  await expect(page.getByText('Закрытый проект')).toBeVisible()
  await expect(page.getByText('Запрос уточнения')).toHaveCount(0)
  await page.getByRole('link',{name:'Мои приглашения'}).click()
  await expect(page.getByText('Предложение отправлено',{exact:true})).toBeVisible()
})

for (const viewer of [false,true]) {
  test('A6 · повторный подбор и публичный кейс — ' + (viewer ? 'карта' : 'продукт'), async ({page}) => {
    await start(page,viewer)
    // Persist the seeded accounts before inserting a private measurement.
    await page.getByRole('checkbox',{name:'ООО «Метричное»'}).check()
    await page.evaluate(key => {
      const data = JSON.parse(localStorage.getItem(key)!)
      Object.assign(data.customer,{problem:'Заявки, аналитика и сайт',scope:'',notes:''})
      data.accounts['79000000002'].projects.secret = {
        published:false,metricsStatus:'Проверено',terms:{metric:'Внутренний замер'},metrics:{measured:'Скрытая сумма'}
      }
      localStorage.setItem(key,JSON.stringify(data))
    },viewer ? 'podelu-next-demo-v1' : key)
    await page.reload()
    const view = page.locator('#team-metric')
    const cards = page.locator('article')
    await expect(cards.first()).toContainText('Метричное')
    await expect(view).toContainText('Без истории · №2')
    await expect(page.locator('#team-contour')).toContainText('Нет истории для сравнения')
    await expect(page.locator('#team-studio')).toContainText('показатель ухудшился')
    await view.getByRole('checkbox').check()
    await view.getByText(/Демокейс ·/).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('20 минут вместо 90')
    await dialog.getByText('К профилю').click()
    await expect(dialog).not.toContainText(/Внутренний замер|Скрытая сумма/)
    await page.keyboard.press('Escape')
    for (let i=0;i<2;i++) {
      await page.getByText('Только по задаче',{exact:true}).click()
      await expect(cards.first()).toContainText('Контур Процессов')
      await expect(view).toContainText('Место №2')
      await page.getByText('С учётом истории',{exact:true}).click()
      await expect(cards.first()).toContainText('Метричное')
      await expect(view.getByRole('checkbox')).toBeChecked()
      await expect(view.getByText(/Демокейс ·/)).toHaveCount(1)
    }
  })
}

test('A6 · отрицательный результат снижает место, отсутствие истории не штрафует',async ({page})=>{
  await start(page)
  await page.evaluate(key=>{
    const data = JSON.parse(localStorage.getItem(key)!)
    Object.assign(data.customer,{problem:'Кабинет и заявки',scope:'',notes:''})
    localStorage.setItem(key,JSON.stringify(data))
  },key)
  await page.reload()
  const studio = page.locator('#team-studio')
  await expect(studio).toContainText('Место №2')
  await expect(studio).toContainText('Без истории · №1')
  await expect(page.locator('#team-contour')).toContainText('Место №1')
  await studio.getByText(/Демокейс ·/).click()
  await expect(page.getByRole('dialog')).toContainText('выросло с 4 до 6 минут')
})
