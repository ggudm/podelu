# ПоДелу

**Работа вдвоём** · [Старт и границы](docs/parallel.md) · [План](PoDelu-Flow-Plan.md) · [A — заказчик](docs/customer/tasks.md) · [B — исполнитель](docs/contractor/tasks.md)

Приложение и отдельный просмотровщик на Next.js App Router. [Карта 34 экранов и границы FSD](PoDelu-Architecture.md).

## Запуск

Node.js 22 или новее. Проект проверен на Node.js 24.

```bash
npm ci
npm run dev
```

Откройте [главную заказчика](http://127.0.0.1:3000/customer), [главную исполнителя](http://127.0.0.1:3000/contractor) или [просмотровщик](http://127.0.0.1:3000/viewer). Старые ссылки вида `/client-spec` перенаправляют в карту. Продукт и карта хранят демоданные раздельно в пределах одного origin.

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Структура

В [UI Kit](http://127.0.0.1:3000/ui-kit) доступны две темы, палитра, типографика, отступы, радиусы, движение и интерактивные примеры. [Стандарт компонентов](PoDelu-Design-System.md) описывает API и правила добавления.

| Команда | Результат |
|---|---|
| `npm run storybook` | [Изолированный каталог](http://127.0.0.1:6006) |
| `npm run build-storybook` | Статичная сборка в `storybook-static/` |
| `npm run test:ui` | Playwright запускает Chrome и при необходимости поднимает Next.js на порту 3000. Нужен установленный Google Chrome. |

| Путь | Ответственность |
|---|---|
| `src/app` | App Router, серверные маршруты, метаданные, провайдеры и Route Handlers |
| `src/views` | Сборка страниц по ролям. Слой Pages из FSD назван Views, чтобы Next.js не увидел каталог Pages Router |
| `src/widgets` | Карта экранов и композиция просмотровщика |
| `src/features` | Общий сценарий входа и регистрации по телефону |
| `src/entities` | Типы заказов, данные демоаккаунтов и хранилище демосценариев |
| `src/shared` | Общий UI, формы, Zod-валидация и базовый RTK Query API |

Страницы рендерятся на сервере. Карта, навигация и разметка маршрута присутствуют в первом HTML. Интерактивные формы и данные браузерного демо подключаются при гидратации. React Hook Form использует Zod resolver и выводит ошибки рядом с полями. Ошибки между полями, включая границы цены и сроков, проверяются при отправке.

RTK Query подключён через `createApi` и middleware. Endpoint `getOrders` реально запрашивает `GET /api/orders`. Для следующих доменов используйте `baseApi.injectEndpoints`. На стороне Next.js серверные данные можно читать в Server Components, а клиентские запросы и кеш вести через RTK Query.

## Демо

Код подтверждения — `1234`. Заказчик для быстрого входа — `+7 900 000-00-00`. Исполнители — `+7 900 000-00-01`, `+7 900 000-00-02` и `+7 900 000-00-03`. Другой номер открывает регистрацию.

Текущий вход, приглашения, переписка, сделки и замеры используют демоданные и браузерное хранилище. Для работы после запуска отдельного API, БД, SMS и платёжного провайдера не требуется. При подключении backend потребуются серверная сессия, проверка доступа и валидация на границе API. Старый HTML-прототип использует отдельное хранилище. Ранее сохранённые в нём демочерновики автоматически не переходят в Next.js.

## Скиллы и документация

- Next.js создаёт `AGENTS.md` с указателем на документацию установленной версии в `node_modules/next/dist/docs`. Там описаны Server Components, Route Handlers и границы гидратации. [Next.js AI Coding Agents](https://nextjs.org/docs/app/guides/ai-agents)
- Для проверки в браузере использован локальный `webapp-testing`. Для структуры React-компонентов использован `vercel-composition-patterns`.
- Для дальнейшей работы над Next.js подойдут официальные `next-dev-loop` для разработки с проверкой и `next-bundle-optimizer` для разбора клиентских бандлов. Для ревью React и Next.js подходит `react-best-practices`. [Скиллы Next.js](https://github.com/vercel/next.js/tree/canary/skills) · [Vercel React Best Practices](https://github.com/vercel/vercel-plugin/tree/main/skills/react-best-practices)
- Правила Redux для App Router и настройка резолвера описаны в первоисточниках. [Redux Toolkit Setup with Next.js](https://redux.js.org/usage/nextjs) · [React Hook Form Resolvers](https://github.com/react-hook-form/resolvers)

