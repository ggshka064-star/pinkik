# Pinkik: розовая соцсеть

Статический сайт (HTML + JS) и бэкенд на Supabase: вход через Google и почту с паролем, база данных, живой чат и онлайн.
Сайт можно выложить на Netlify или GitHub Pages, сервера у тебя не будет.

Файлы:
- `index.html`, `app.js`: интерфейс (профили, стена, лента, чат, подарки, чёрный список, жалобы)
- `backend.js`: связь с Supabase и экран входа
- `schema.sql`: таблицы и правила доступа
- `config.js`: сюда вставляется адрес и ключ проекта

## 1. Supabase (бесплатного тарифа хватит для старта)
1. Зарегистрируйся на supabase.com и создай проект (New project). Запомни пароль базы.
2. SQL Editor, New query: вставь весь `schema.sql`, нажми Run.
3. Project Settings, API: скопируй **Project URL** и **anon public key** в `config.js`.

## 2. Вход по почте и паролю
Authentication, Providers, Email: включено по умолчанию. Если не хочешь подтверждения почты на старте, выключи «Confirm email» (потом лучше включить обратно).

## 3. Вход через Google
1. Google Cloud Console, создай проект, APIs & Services, OAuth consent screen (External), затем Credentials, Create credentials, OAuth client ID, тип Web application.
2. В Authorized redirect URIs добавь адрес из Supabase (Authentication, Providers, Google, поле Callback URL), он выглядит как `https://ТВОЙ-ПРОЕКТ.supabase.co/auth/v1/callback`.
3. Client ID и Client secret вставь в Supabase (Authentication, Providers, Google) и включи провайдер.

## 4. Адрес сайта в Supabase
Authentication, URL Configuration: в **Site URL** и **Redirect URLs** добавь адрес, где будет жить сайт (например `https://pinkik.netlify.app/`). Без этого вход через Google и письма подтверждения не вернут человека на сайт.

## 5. Выложить сайт
- **Netlify:** app.netlify.com, Add new site, Deploy manually, перетащи папку с этими файлами. Либо подключи GitHub-репозиторий.
- **GitHub Pages:** залей файлы в репозиторий, Settings, Pages, Deploy from a branch (main, корень).
Затем впиши полученный адрес в шаг 4.

## 6. Стать администратором
Зарегистрируйся на сайте, создай профиль, затем выполни в SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'твоя@почта.com';
```
После этого в меню появится пункт «Жалобы», а ты сможешь удалять любые сообщения.

## Что учесть
- Фото в записях и аватарки хранятся в базе в сжатом виде (до 150 КБ). Когда сайт вырастет, их лучше перенести в Supabase Storage.
- Политика конфиденциальности и согласие на хранение данных нужны, как только на сайт придут чужие люди (почта, фото, переписка).
- Защита от спама (ограничение частоты сообщений) в этой версии не добавлена.
- `anon key` публичный, это нормально: данные защищают правила доступа в `schema.sql`. Никогда не вставляй в сайт ключ `service_role`.
