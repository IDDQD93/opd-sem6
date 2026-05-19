# EduPlatform — Модуль домашних заданий

Адаптивный SPA-интерфейс для управления домашними заданиями, построенный на HTML5 + CSS3 + Vanilla JS.

## Структура файлов

```
eduplatform/
├── index.html      — разметка, все страницы (SPA)
├── styles.css      — дизайн-система + адаптивность
├── app.js          — роутинг, состояние, интерактивность
├── sw.js           — Service Worker (PWA, кэш)
├── manifest.json   — PWA-манифест
└── README.md       — эта инструкция
```


## Запуск

### Вариант 1 — Live Server (рекомендуется)

```bash
# VS Code → правая кнопка на index.html → "Open with Live Server"
# или установить глобально:
npm install -g live-server
cd eduplatform
live-server
```

Откроется `http://127.0.0.1:8080`

### Вариант 2 — Python HTTP Server

```bash
cd eduplatform

# Python 3
python3 -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Откроется `http://localhost:8000`

### Вариант 3 — Node.js serve

```bash
npm install -g serve
cd eduplatform
serve .
```

### Вариант 4 — Просто открыть файл

Открыть `index.html` в браузере двойным кликом.  
(Service Worker не зарегистрируется без HTTP-сервера, но всё остальное работает)

## Технические возможности

- **Роутинг**: hash-based (`#page`), кнопки «Назад» работают корректно
- **Состояние**: объект `state` в `app.js`, обновляется через чистые функции
- **Адаптивность**: 1280px / 768px / 375px breakpoints, таблицы в card-режиме на мобильных
- **PWA**: `manifest.json` + `sw.js`, cache-first стратегия
- **Drag & Drop**: перетаскивание вопросов в конструкторе
- **Доступность**: ARIA-атрибуты, семантические теги, focus management
- **Mock API**: `mockApi` в `app.js` имитирует задержку сервера


### Фронтенд (TypeScript + React)
```
npm create vite@latest edu-client -- --template react-ts
npm install @tanstack/react-query zustand react-router-dom axios
```

### Бэкенд (Node.js + Fastify)
```
npm init fastify
npm install prisma @prisma/client fastify-jwt pino
npx prisma init
```

### Инфраструктура
```
docker-compose up -d  # PostgreSQL + Redis + RabbitMQ + Keycloak
```

### CI/CD (Docker)
```bash
docker build -t eduplatform-frontend .
docker run -p 80:80 eduplatform-frontend
```

## Дизайн-токены 

```css
--clr-primary:       #2563EB   /* Primary brand */
--clr-primary-dark:  #1D4ED8
--clr-primary-light: #DBEAFE
--clr-text-1:        #0F172A   /* Main text */
--clr-text-2:        #334155
--clr-text-side:     #64748B
--clr-border:        #CBD5E1
--clr-bg:            #F8FAFC
--clr-red:           #EF4444
--clr-green:         #22C55E
--clr-orange:        #F59E0B
```

Шрифт: **Inter** (400, 500, 600, 700), Google Fonts

