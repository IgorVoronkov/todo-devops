import express, { type ErrorRequestHandler } from 'express'
import { pool } from './db'

const app = express()
const port = Number(process.env.PORT ?? 3001)

app.use(express.json())

app.get('/api/tasks', async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT id, title, done, created_at FROM tasks ORDER BY id',
  )
  res.json(rows)
})

app.post('/api/tasks', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : ''
  if (!title) {
    res.status(400).json({ error: 'title is required' })
    return
  }

  const { rows } = await pool.query(
    'INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, done, created_at',
    [title],
  )
  res.status(201).json(rows[0])
})

app.patch('/api/tasks/:id', async (req, res) => {
  const id = Number(req.params.id)
  const hasTitle = typeof req.body?.title === 'string'
  const hasDone = typeof req.body?.done === 'boolean'

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'invalid id' })
    return
  }
  if (!hasTitle && !hasDone) {
    res.status(400).json({ error: 'title or done is required' })
    return
  }

  const title = hasTitle ? req.body.title.trim() : null
  if (hasTitle && !title) {
    res.status(400).json({ error: 'title must not be empty' })
    return
  }

  const { rows } = await pool.query(
    `UPDATE tasks
     SET title = COALESCE($2, title), done = COALESCE($3, done)
     WHERE id = $1
     RETURNING id, title, done, created_at`,
    [id, title, hasDone ? req.body.done : null],
  )

  if (!rows[0]) {
    res.status(404).json({ error: 'task not found' })
    return
  }
  res.json(rows[0])
})

app.delete('/api/tasks/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'invalid id' })
    return
  }

  const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id])
  if (!result.rowCount) {
    res.status(404).json({ error: 'task not found' })
    return
  }
  res.status(204).end()
})

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'internal server error' })
}
app.use(errorHandler)

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
