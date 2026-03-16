## Описание проекта

Этот репозиторий содержит backend‑API на базе **NestJS** для системы учёта сканирований контейнеров (например, мусорных баков) с помощью QR‑кодов.  
Сервис предоставляет:
- регистрацию и аутентификацию пользователей (включая **JWT** и вход через **Google OAuth2**);
- управление пользователями и их ролями (User/Admin);
- управление городами и контейнерами;
- регистрацию сканов контейнеров пользователями с возможностью начисления баллов.

API документировано с помощью **OpenAPI/Swagger** и может быть исследовано через веб‑интерфейс.

---

## Используемые технологии

- **Язык и рантайм**
  - Node.js 22 (alpine‑образ для Docker)
  - TypeScript

- **Фреймворк**
  - NestJS 11 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`)

- **База данных и ORM**
  - PostgreSQL 16 (основная БД)
  - SQLite (in‑memory, для тестов)
  - TypeORM (`@nestjs/typeorm`, `typeorm`, `pg`, `sqlite3`)

- **Аутентификация и безопасность**
  - JWT (`@nestjs/jwt`, `passport-jwt`)
  - Google OAuth2 (`passport-google-oauth20`)
  - Passport.js (`passport`, `@nestjs/passport`)
  - Хеширование паролей — `bcrypt`

- **API‑документация**
  - `@nestjs/swagger`
  - `swagger-ui-express`

- **Инфраструктура и окружения**
  - `@nestjs/config` — работа с env‑переменными
  - Docker + Docker Compose — контейнеризация и локальный запуск

- **Качество кода и тестирование**
  - ESLint + Prettier
  - Jest + Supertest (`jest`, `ts-jest`, `@nestjs/testing`, `supertest`)

---

## Структура основных модулей

- `AppModule` — корневой модуль приложения, конфигурация БД, подключение доменных модулей и глобальных guard‑ов.
- `AuthModule` — регистрация/логин, JWT, Google OAuth2.
- `UsersModule` — работа с пользователями и баллами.
- `CitiesModule` — справочник городов.
- `BinsModule` — контейнеры/баки.
- `ScansModule` — сканы контейнеров пользователями.

Для более подробного описания модулей см. файлы в папке `docs/`:
- `docs/app-module.md`
- `docs/auth-module.md`
- `docs/users-module.md`
- `docs/cities-module.md`
- `docs/bins-module.md`
- `docs/scans-module.md`

---

## Подготовка окружения

### 1. Предварительные требования

- **Node.js**: не ниже 20, рекомендуется 22 LTS.
- **npm**: поставляется вместе с Node.js.
- **Docker** и **Docker Compose** (для запуска через контейнеры).

Проверьте версии:

```bash
node -v
npm -v
docker -v
docker compose version
```

### 2. Клонирование репозитория и установка зависимостей

```bash
git clone <your-repo-url>
cd proj
npm install
```

### 3. Настройка переменных окружения

В корне проекта есть файл `.env.example`. Создайте на его основе файл окружения, например для локальной разработки:

```bash
cp .env.example .env.development
```

Проверьте и при необходимости измените значения:

- `PORT` — порт HTTP‑сервера (по умолчанию `3000`);
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — параметры подключения к PostgreSQL;
- `JWT_SECRET` — секрет для подписи JWT;
- `JWT_EXPIRES_IN` — время жизни токена (например, `3600s`);
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` — параметры Google OAuth2.

> **Важно:** значения `JWT_SECRET` и ключи Google необходимо задать безопасно (не хранить реальные значения в Git).

---

## Сборка и запуск без Docker

### Режим разработки

```bash
npm run start:dev
```

Скрипт:
- выставляет `NODE_ENV=development`;
- запускает NestJS в режиме watch на порту `PORT` (по умолчанию `3000`).

После запуска API будет доступен по адресу `http://localhost:3000`.

### Production‑сборка и запуск

1. Собрать проект:

```bash
npm run build
```

2. Запустить production‑версию:

```bash
npm run start:prod
```

При этом используется собранный код из `dist/main.js`.

---

## Сборка и запуск с помощью Docker и Docker Compose

### 1. Dockerfile

Проект использует многостейджевый Dockerfile:

- **Стадия build** (`node:22-alpine`):
  - установка прод‑зависимостей;
  - копирование исходников;
  - команда `npm run build`.
- **Стадия runtime** (`node:22-alpine`):
  - копируются только `package*.json`, `node_modules` и `dist`;
  - выставляется `NODE_ENV=production`;
  - открывается порт `3000`;
  - старт приложения: `node dist/main.js`.

### 2. Docker Compose

Файл `docker-compose.yml` поднимает два сервиса:

- **postgres**
  - образ: `postgres:16-alpine`;
  - порты: `5432:5432`;
  - переменные окружения:
    - `POSTGRES_USER=postgres`
    - `POSTGRES_PASSWORD=postgres`
    - `POSTGRES_DB=greek_trash_qr`
  - volume `postgres_data` для сохранения данных;
  - healthcheck через `pg_isready`.

- **api**
  - сборка из текущего каталога (`build: .`);
  - порт: `3000:3000`;
  - зависимость от `postgres` (`depends_on`);
  - использует `env_file: .env.development`;
  - дополнительно задаёт:
    - `NODE_ENV=development`
    - `DB_HOST=postgres` (важно: имя сервиса в docker‑сети).

### 3. Запуск через Docker Compose

```bash
docker compose up --build
```

После успешного запуска:
- API будет доступно по адресу `http://localhost:3000`;
- База данных PostgreSQL — по `localhost:5432` (логин/пароль см. в `docker-compose.yml`).

Остановить контейнеры:

```bash
docker compose down
```

---

## Тестирование

### Unit‑ и интеграционные тесты

```bash
npm test
```

Дополнительно:

- `npm run test:watch` — запуск тестов в watch‑режиме;
- `npm run test:cov` — покрытие кода;
- `npm run test:debug` — запуск тестов с отладкой.

### End‑to‑end тесты

```bash
npm run test:e2e
```

E2E‑тесты используют in‑memory SQLite (см. конфигурацию БД в `AppModule`).  
Пример: `test/auth.e2e-spec.ts` проверяет работу эндпоинтов `/auth`.

---

## Валидация и форматирование кода

- `npm run lint` — запуск ESLint с авто‑фиксом для `src`, `apps`, `libs`, `test`;
- `npm run format` — форматирование исходного кода с помощью Prettier.

Рекомендуется запускать эти команды перед коммитами для поддержания качества кода.

---

## Документация API (Swagger)

Приложение использует `@nestjs/swagger` для генерации OpenAPI‑спеки.  
Типичная конфигурация позволяет открыть Swagger UI по адресу (по умолчанию):

- `http://localhost:3000/api` — веб‑интерфейс документации (путь может отличаться, уточните в `main.ts`).

Все контроллеры аннотированы с помощью декораторов:
- `@ApiTags` — группировка эндпоинтов;
- `@ApiOperation`, `@ApiOkResponse`, `@ApiBearerAuth` и др. — описание поведения и авторизации.

---

## Описание эндпоинтов

Ниже приведено краткое описание основных HTTP‑эндпоинтов.  
Префикс `http://localhost:3000` опущен для краткости.

### 1. Health‑check

- **GET /**  
  - **Доступ**: публичный (`@Public`)  
  - **Описание**: проверка работоспособности API.  
  - **Ответ**: строка (например, `"Hello World!"` в зависимости от реализации `AppService`).

---

### 2. Аутентификация (`/auth`)

#### POST /auth/register

- **Описание**: регистрация нового пользователя.
- **Доступ**: публичный.
- **Тело запроса (`RegisterDto`)**:
  - `email` — строка, корректный email;
  - `password` — строка, надёжный пароль.
- **Ответ (201)**:
  - `{ "accessToken": "<jwt-token>" }`.
- **Ошибки**:
  - `409 Conflict` — пользователь с таким email уже существует;
  - `400 Bad Request` — невалидные данные.

#### POST /auth/login

- **Описание**: аутентификация существующего пользователя.
- **Доступ**: публичный.
- **Тело запроса (`LoginDto`)**:
  - `email` — строка;
  - `password` — строка.
- **Ответ (201)**:
  - `{ "accessToken": "<jwt-token>" }`.
- **Ошибки**:
  - `401 Unauthorized` — неверный email или пароль.

#### GET /auth/me

- **Описание**: получить данные текущего аутентифицированного пользователя.
- **Авторизация**: `Authorization: Bearer <jwt-token>`.
- **Ответ (200)**, пример:
  - `{ "sub": "<user-id>", "email": "user@example.com", "roles": ["User"] }`.
- **Ошибки**:
  - `401 Unauthorized` — отсутствует/невалиден токен.

#### GET /auth/google

- **Описание**: инициализация входа через Google OAuth2.
- **Доступ**: публичный.
- **Ответ**:
  - `302 Found` с заголовком `Location`, указывающим на страницу авторизации Google.

#### GET /auth/google/callback

- **Описание**: callback‑эндпоинт Google OAuth2.
- **Доступ**: публичный, но защищён `AuthGuard('google')`.
- **Поведение**:
  - после успешной аутентификации Google данные пользователя передаются в `AuthService.handleGoogleLogin`;
  - сервис либо находит существующего пользователя, либо создаёт нового.

---

### 3. Города (`/cities`)

#### POST /cities

- **Описание**: создание города.
- **Авторизация**:
  - `Authorization: Bearer <jwt-token>`;
  - требуется роль `Admin` (`@Roles(Role.Admin)`).
- **Тело запроса (`CreateCityDto`)**:
  - поля зависят от реализации DTO (например, `name`, `country` и т.д.).
- **Ответ (201)**:
  - объект созданного города.
- **Ошибки**:
  - `403 Forbidden` — у пользователя нет роли `Admin`;
  - `401 Unauthorized` — нет валидного токена.

#### GET /cities

- **Описание**: получить список городов.
- **Авторизация**:
  - `Authorization: Bearer <jwt-token>` (общий `JwtAuthGuard`).
- **Ответ (200)**:
  - массив городов.

---

### 4. Контейнеры (`/bins`)

#### POST /bins

- **Описание**: создание контейнера/бака.
- **Авторизация**:
  - `Authorization: Bearer <jwt-token>`;
  - требуется роль `Admin`.
- **Тело запроса (`CreateBinDto`)**:
  - поля зависят от реализации DTO (например, `cityId`, `location`, `type` и т.п.).
- **Ответ (201)**:
  - объект созданного контейнера.
- **Ошибки**:
  - `403 Forbidden` — нет роли `Admin`;
  - `401 Unauthorized`.

#### GET /bins

- **Описание**: получить список контейнеров.
- **Авторизация**:
  - `Authorization: Bearer <jwt-token>`.
- **Ответ (200)**:
  - массив контейнеров.

---

### 5. Сканы (`/scans`)

#### POST /scans

- **Описание**: зарегистрировать скан контейнера (например, по QR‑коду).
- **Авторизация**:
  - `Authorization: Bearer <jwt-token>`;
  - используется payload `JwtPayload` из `req.user`.
- **Тело запроса (`CreateScanDto`)**:
  - поля зависят от реализации DTO (например, `binId`, дополнительные данные скана).
- **Логика**:
  - контроллер извлекает пользователя из `req.user`;
  - при отсутствии пользователя выбрасывается `UnauthorizedException`;
  - вызывается `ScansService.create(userId, dto)`.
- **Ответ (201)**:
  - объект созданного скана.
- **Ошибки**:
  - `401 Unauthorized` — при отсутствии/невалидном токене;
  - возможны другие коды (например, `404`, если контейнер не найден) — зависят от реализации сервиса.

---

## Разработка и расширение

- Следуйте принципам SOLID и KISS при добавлении новых модулей и эндпоинтов.
- При добавлении нового ресурса:
  1. Создайте модуль (`*.module.ts`), сущность (`*.entity.ts`), сервис и контроллер.
  2. Опишите DTO с помощью `class-validator` / `class-transformer`.
  3. Добавьте декораторы Swagger (`@ApiTags`, `@ApiOperation`, `@ApiOkResponse` и т.д.).
  4. При необходимости — защиту через `JwtAuthGuard` и `@Roles`.
  5. Обновите документацию в `docs/` и в этом `README.md`.

Это обеспечит единообразие архитектуры и облегчит сопровождение проекта.
