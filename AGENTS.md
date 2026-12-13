<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## ПоДелу · роли страниц

В первой строке каждого нового `page.tsx` и файла представления страницы в `src/views` ставь комментарий `// @role заказчик` или `// @role исполнитель`. Для общей страницы перечисляй роли через запятую, например `// @role заказчик, исполнитель`. Для внутренних страниц указывай фактическую роль менеджера или куратора. Комментарий ставь перед директивой `'use client'`.

## Архитектура и проверка

- Рабочие страницы размещай в `src/app/(product)/customer` и `src/app/(product)/contractor`. Оболочка карты живёт в `src/app/viewer`. Корневой `[screen]` сохраняет старые ссылки. В карте `client` означает заказчика, `provider` — исполнителя.
- Добавляй адрес в `src/shared/routing/routes.ts`, описание и роль в `src/widgets/screen-map/model/seed.ts`. Для общего экрана используй `Action`, `useScreenPath` или `useNavigate`. Проверяй ссылку из обоих режимов, прямой вход, обновление и неизвестный шаг. Метки ролей описывают назначение UI. Доступ к данным проверяется отдельно.
- Направление зависимостей FSD — `app → views → widgets → features → entities → shared`. Внутри среза используй относительные импорты. Из другого среза импортируй через публичный API. Клиентские хуки RTK Query экспортируй через клиентскую точку входа отдельно от серверных данных.
- Размещай состояние конкретного пользователя в провайдере соответствующего режима. Сохраняй изоляцию продукта и просмотровщика. Доступ к браузерным API выполняй после гидратации или в обработчиках.
- Сверяй интерфейс с [дизайн-системой](PoDelu-Design-System.md). При изменении маршрутов запускай lint, typecheck, build и проверку затронутых переходов в браузере. Обновляй [карту](PoDelu-Architecture.md) и журнал итерации.

## Параллельная разработка

Сначала проверь текущую ветку и прочитай [границы работ](docs/parallel.md). В customer/* веди отметки только в docs/customer/tasks.md, в contractor/* — только в docs/contractor/tasks.md. Сводный [план](PoDelu-Flow-Plan.md), общие маршруты, карта, авторизация, стили, модели и зависимости обновляются отдельно в shared/* одним интегратором. Если понадобилось изменение общей части, опиши его в журнале своей роли и выдели отдельный PR. Не исправляй файлы другой роли заодно. Перед PR запусти npm run check:scope и проверки из README.

Для иконок интерфейса используй Hugeicons через `@/shared/ui/icons`. В раскрывающихся блоках заменяй браузерный маркер `summary` на `ChevronDown`.

Для выпадающих списков используй `SelectField` из `@/shared/ui/select-field`. Нативный `select` размещай только внутри этого компонента.
