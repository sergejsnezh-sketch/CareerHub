# CareerHub — биржа вакансий и резюме

## Стек
- Node.js, Express 5
- PostgreSQL
- Sequelize ORM
- HTML, CSS, JavaScript
- JWT-подобные токены HS256; пароли хранятся как хэш scrypt (с солью)

## Запуск
1. Установить Node.js и PostgreSQL.
2. Создать базу данных `job_exchange_db`.
3. В `.env` указать параметры PostgreSQL и собственный `JWT_SECRET`.
4. В терминале проекта выполнить `npm install`.
5. Запустить `npm start`.
6. Открыть `http://localhost:8080`.


## Роли
После регистрации пользователь получает роль `user`. Для назначения администратора выполните в PostgreSQL:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```
Затем выйдите из аккаунта и войдите снова, чтобы получить токен с новой ролью.

## API
Все защищённые запросы передают заголовок `Authorization: Bearer <token>`.

| Метод | Endpoint | Назначение |
|---|---|---|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/auth/me` | Текущий пользователь |
| GET | `/api/vacancies` | Список активных вакансий; поиск `?q=` |
| GET | `/api/vacancies/:id` | Карточка вакансии |
| GET | `/api/vacancies/mine` | Вакансии пользователя |
| POST | `/api/vacancies` | Создание вакансии |
| PUT | `/api/vacancies/:id` | Изменение вакансии |
| DELETE | `/api/vacancies/:id` | Удаление вакансии |
| GET | `/api/resumes` | Резюме пользователя; администратор видит все |
| GET | `/api/resumes/:id` | Одно резюме |
| POST | `/api/resumes` | Создание резюме |
| PUT | `/api/resumes/:id` | Изменение резюме |
| DELETE | `/api/resumes/:id` | Удаление резюме |
| POST | `/api/applications` | Отклик на вакансию |
| GET | `/api/applications/mine` | Отклики пользователя/работодателя |
| PATCH | `/api/applications/:id/status` | Изменение статуса отклика |

## Коды ответов
- `200` — успешное чтение/изменение/удаление;
- `201` — запись создана;
- `400` — ошибка валидации или повторный отклик;
- `401` — требуется вход или неверные данные авторизации;
- `403` — недостаточно прав;
- `404` — запись не найдена;
- `500` — внутренняя ошибка сервера.

## Связи базы данных
- `users 1—N vacancies`
- `users 1—N resumes`
- `vacancies 1—N applications`
- `resumes 1—N applications`

## Postman
Для проверки сначала выполните регистрацию или вход. Скопируйте `token` из ответа и добавьте в Authorization тип Bearer Token. Затем отправьте запросы из таблицы API. Примеры JSON:

Регистрация:
```json
{"name":"Иван Иванов","email":"ivan@example.com","password":"password123"}
```
Создание вакансии:
```json
{"title":"Frontend-разработчик","company":"Example","city":"Астана","salary":450000,"employment":"Полная занятость","description":"Разработка интерфейсов","requirements":"HTML, CSS, JavaScript"}
```
Создание резюме:
```json
{"profession":"Frontend-разработчик","experience":"1 год","city":"Астана","desiredSalary":400000,"skills":"HTML, CSS, JavaScript","about":"Начинающий специалист"}
```
Отклик:
```json
{"vacancyId":1,"resumeId":1,"message":"Здравствуйте! Прошу рассмотреть мое резюме."}
```

## Готовая коллекция Postman
В корне проекта находится файл `CareerHub_Postman_Collection.json`. Импортируйте его в Postman. Для защищённых запросов скопируйте токен из ответа `Register` или `Login` и вставьте его в переменную коллекции `token`. Для запросов создания отклика сначала создайте вакансию и резюме, затем укажите их реальные ID вместо примеров `1`.
