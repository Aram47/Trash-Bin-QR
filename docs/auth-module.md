## AuthModule

**Назначение**: модуль аутентификации и авторизации пользователей, обеспечивающий регистрацию, логин, работу с JWT и OAuth2 через Google.

- **Основные зависимости**
  - `UsersModule` — поиск и создание пользователей, начисление баллов.
  - `PassportModule` — интеграция стратегий аутентификации Passport.
  - `JwtModule` — выпуск и валидация JWT‑токенов:
    - секрет берётся из `JWT_SECRET` (по умолчанию `test_jwt_secret`);
    - время жизни токена — из `JWT_EXPIRES_IN` (по умолчанию 3600 секунд).

- **Провайдеры**
  - `AuthService` — доменная логика аутентификации:
    - регистрация по email/паролю (`RegisterDto`);
    - логин и выдача access‑token (`LoginDto`);
    - обработка входа через Google (`handleGoogleLogin`).
  - `JwtStrategy` — валидация JWT‑токена и формирование `JwtPayload`.
  - `GoogleStrategy` — стратегия Google OAuth2, создающая/находящая пользователя по `googleId` и email.

- **Контроллер**
  - `AuthController` (`/auth`):
    - `POST /auth/register` (`@Public`) — регистрация пользователя, возвращает токен.
    - `POST /auth/login` (`@Public`) — логин по email/паролю, возвращает токен.
    - `GET /auth/me` (под `JwtAuthGuard`) — данные текущего аутентифицированного пользователя.
    - `GET /auth/google` (`@Public`, `AuthGuard('google')`) — инициализация Google OAuth2 (редирект на Google).
    - `GET /auth/google/callback` (`@Public`, `AuthGuard('google')`) — callback от Google, делегирует вход в `AuthService`.

**Использование**: импортируется в `AppModule`, другие модули используют результат аутентификации через глобальный `JwtAuthGuard` и декораторы (`@Roles`, `@Public`).
