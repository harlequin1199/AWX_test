# AWX Exchange Form

Тестовое React-приложение формы обмена валют с API-пересчетом значений, валидацией пользовательского ввода и адаптивным интерфейсом на Material UI.

## Что реализовано

- Два связанных поля обмена: `RUB -> USDT`.
- Первичный расчет и все последующие пересчеты идут через AWX API.
- Нормализация числового ввода выполнена через `decimal.js`, без ошибок плавающей точки.
- Есть пресеты `25%`, `50%`, `75%`, `100%` для обеих сторон обмена.
- Поддержаны локальное редактирование, commit по `blur` и `Enter`, базовый throttling API-запросов и обработка ошибок.

## Стек

- React 19
- TypeScript
- Vite
- Material UI
- Vitest + Testing Library
- decimal.js

## Запуск проекта

Требования:

- Node.js 20+ рекомендуется
- npm

Установка зависимостей:

```bash
npm install
```

Локальный запуск:

```bash
npm run dev
```

Тесты:

```bash
npm test
```

Проверка TypeScript:

```bash
npx tsc -p tsconfig.app.json --noEmit
```

## Работа с API

- Во время локальной разработки запросы на `/b2api` проксируются через Vite на `https://awx.pro`.
- Основной клиент находится в `src/api/client.ts`.
- Форма и orchestration логики находятся в `src/App.tsx`.

## Структура проекта

- `src/App.tsx` — корневая форма обмена и координация API-пересчетов.
- `src/api/client.ts` — клиент запроса расчета.
- `src/features/exchange/components/AmountField.tsx` — поле ввода суммы.
- `src/features/exchange/components/ProgressScale.tsx` — процентные пресеты.
- `src/features/exchange/hooks/useEditableAmount.ts` — управление редактируемым значением.
- `src/features/exchange/lib/normalizeAmount.ts` — парсинг, нормализация и расчет процентов.
- `src/features/exchange/theme/tokens.ts` — дизайн-токены интерфейса.

## Что важно знать

- Продакшен-сборка в рамках передачи не прикладывается.
- В ветке сохранены исходный код и рабочие материалы, необходимые для разработки, запуска и тестирования проекта.
- Проект покрыт тестами на ключевое поведение формы, нормализацию чисел и взаимодействие с API-клиентом.
