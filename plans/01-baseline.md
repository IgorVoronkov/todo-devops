# Этап 1. Болванка без Docker

**Цель:** собрать рабочее приложение вручную и почувствовать, что именно больно
в запуске из трёх терминалов. Docker здесь не используем.

**Результат:** React-фронт показывает задачи из Express API, API читает и пишет
в локальный PostgreSQL. Всё поднимается по инструкции в трёх терминалах.

## Договорённости

- Одна таблица `tasks`: `id`, `title`, `done`, `created_at`.
- Ресурс `/api/tasks` с CRUD: список, создание, изменение, удаление.
- Один экран: добавить, отметить, переименовать, удалить.
- Схема и сиды на этом этапе применяются **вручную** через `psql`.
  Автоматизацию перенесём в этап 4, чтобы была реальная боль.
- Порты: PostgreSQL `5432`, API `3001`, Vite `5173`.
- Фронт ходит на относительный `/api`, Vite проксирует на API. CORS не нужен.

## Шаги

1. [x] Создать `api/` и `web/`, поставить зависимости.
2. [x] Установить PostgreSQL 17 через Homebrew, запустить кластер.
3. [x] Создать роль `todo`, базу `todo`, применить `db/schema.sql` и `db/seed.sql`.
4. [x] Поднять API на `:3001`, проверить CRUD через `curl`.
5. [x] Поднять Vite на `:5173`, проверить экран и прокси `/api`.
6. [x] Пройти сценарий CRUD в браузере.
7. [x] Записать 3–4 боли ручного запуска — вход для этапа 3.

## Команды

### Один раз: PostgreSQL

```bash
brew install postgresql@17
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"

# терминал 1 — база в foreground
LC_ALL=en_US.UTF-8 postgres -D /opt/homebrew/var/postgresql@17
```

```bash
# соседний терминал — роль, база, схема, сиды
# если роль и база уже есть, две CREATE-команды пропустить
psql -d postgres -c "CREATE ROLE todo LOGIN PASSWORD 'todo';"
psql -d postgres -c "CREATE DATABASE todo OWNER todo;"
psql "postgresql://todo:todo@localhost:5432/todo" -f db/schema.sql
psql "postgresql://todo:todo@localhost:5432/todo" -f db/seed.sql
```

### Зависимости

```bash
pnpm -C api install && pnpm -C web install
cp api/.env.example api/.env
```

### Три терминала

```bash
# 1 — база
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"
LC_ALL=en_US.UTF-8 postgres -D /opt/homebrew/var/postgresql@17

# 2 — API
pnpm -C api dev

# 3 — фронт
pnpm -C web dev
```

Открыть `http://localhost:5173`.

## Проверки

- [x] `curl http://localhost:3001/api/tasks` отдаёт три задачи из сидов.
- [x] `POST`, `PATCH`, `DELETE` меняют данные и видны в `psql`.
- [x] На `http://localhost:5173` список грузится через прокси Vite.
- [x] Добавление, чекбокс, переименование и удаление работают без перезагрузки.
- [x] После перезапуска API данные остаются (они в PostgreSQL, не в памяти).

## Типовые ошибки

- `ECONNREFUSED 127.0.0.1:5432` — не запущен PostgreSQL или не тот порт.
- `relation "tasks" does not exist` — не применён `db/schema.sql`.
- `password authentication failed for user "todo"` — не создана роль или другой пароль.
- `EADDRINUSE :3001` — порт занят, проверь `lsof -nP -iTCP:3001 -sTCP:LISTEN`.
- Пустая страница или ошибка прокси — не запущен API на `:3001`.
- `psql: command not found` — не выполнен `export PATH` для keg-only формулы.

## Вопросы на понимание

1. Почему фронт обращается к `/api`, а не к `http://localhost:3001` напрямую?
2. Что произойдёт, если применить только `schema.sql`, но не `seed.sql`?
3. Почему схема применяется вручную, а не при старте API, и что это меняет в этапе 4?
4. Чем данные в PostgreSQL отличаются от состояния в памяти Express?

## Боли ручного запуска

1. **Три терминала и порядок запуска.** Забыл базу — API падает с `ECONNREFUSED`;
   забыл API — фронт показывает ошибку прокси. Нет одной команды, которая поднимает всё.
2. **Ручная подготовка БД.** Установка PostgreSQL, создание роли и базы, применение
   схемы и сидов. На новой машине это нужно повторить, легко пропустить шаг.
3. **Конфиг размазан по файлам.** `DATABASE_URL` в `api/.env`, адрес API в
   `web/vite.config.ts`, порты в README. Смена порта — правки в нескольких местах.
4. **Глобальные версии и «у меня работает».** Node, pnpm, Homebrew и PostgreSQL
   живут на хосте, версии не зафиксированы. Локальный PostgreSQL занимает `5432`
   и позже будет мешать контейнеру.

**Статус:** код готов 2026-12-02; этап закроется после ответов на вопросы выше.
