# Todo: React + Express + PostgreSQL

Учебный проект курса по Docker Compose. Этап 1 — приложение запускается вручную,
без Docker, в трёх терминалах.

## Стек

| Слой | Технологии | Порт |
|------|------------|------|
| Фронт | React + Vite + TypeScript | 5173 |
| API | Node.js + Express + TypeScript | 3001 |
| БД | PostgreSQL 17 | 5432 |

## Требования

- Node.js 22.12+ и pnpm;
- PostgreSQL 17, установленный через Homebrew.

## Установка зависимостей

```bash
pnpm -C api install && pnpm -C web install
cp api/.env.example api/.env
```

> `api/pnpm-workspace.yaml` — не workspace, а настройка pnpm 12: разрешает
> install-скрипт `esbuild`, который нужен `tsx`.

## PostgreSQL: один раз

```bash
brew install postgresql@17
```

Запустить базу в отдельном терминале:

```bash
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"
LC_ALL=en_US.UTF-8 postgres -D /opt/homebrew/var/postgresql@17
```

В соседнем терминале создать роль, базу и применить схему с сидами:

```bash
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"

psql -d postgres -c "CREATE ROLE todo LOGIN PASSWORD 'todo';"
psql -d postgres -c "CREATE DATABASE todo OWNER todo;"

psql "postgresql://todo:todo@localhost:5432/todo" -f db/schema.sql
psql "postgresql://todo:todo@localhost:5432/todo" -f db/seed.sql
```

Если роль и база уже существуют, две команды `CREATE` можно пропустить.
Повторный запуск `schema.sql` безопасен, `seed.sql` добавляет задачи только
в пустую таблицу.

## Запуск: три терминала

**Терминал 1 — база:**

```bash
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"
LC_ALL=en_US.UTF-8 postgres -D /opt/homebrew/var/postgresql@17
```

**Терминал 2 — API:**

```bash
pnpm -C api dev
```

**Терминал 3 — фронт:**

```bash
pnpm -C web dev
```

Открыть <http://localhost:5173>.

## API

| Метод | Путь | Тело | Ответ |
|-------|------|------|-------|
| GET | `/api/tasks` | — | список задач |
| POST | `/api/tasks` | `{"title": "..."}` | созданная задача, 201 |
| PATCH | `/api/tasks/:id` | `{"title"?: "...", "done"?: true}` | изменённая задача |
| DELETE | `/api/tasks/:id` | — | 204 |

Проверка из терминала:

```bash
curl http://localhost:3001/api/tasks
curl -X POST http://localhost:3001/api/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Проверить API"}'
```

## Остановка

`Ctrl+C` в каждом терминале. Данные остаются в PostgreSQL и переживают
перезапуск API и фронта.
