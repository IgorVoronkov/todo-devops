INSERT INTO tasks (title, done)
SELECT title, done
FROM (VALUES
  ('Прочитать plans/README.md', TRUE),
  ('Поднять API на порту 3001', FALSE),
  ('Сделать CRUD на фронте', FALSE)
) AS seed(title, done)
WHERE NOT EXISTS (SELECT 1 FROM tasks);
