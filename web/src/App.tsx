import { useEffect, useState, type FormEvent } from 'react'
import { createTask, deleteTask, listTasks, updateTask, type Task } from './api'
import './styles.css'

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Неизвестная ошибка'
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listTasks()
      .then(setTasks)
      .catch((problem: unknown) => setError(errorMessage(problem)))
      .finally(() => setLoading(false))
  }, [])

  async function handleAdd(event: FormEvent) {
    event.preventDefault()
    const value = title.trim()
    if (!value) return

    try {
      const task = await createTask(value)
      setTasks((current) => [...current, task])
      setTitle('')
      setError('')
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  async function handleToggle(task: Task) {
    try {
      const updated = await updateTask(task.id, { done: !task.done })
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? updated : item)),
      )
      setError('')
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id)
    setEditingTitle(task.title)
  }

  async function saveEdit(task: Task) {
    const value = editingTitle.trim()
    if (!value) {
      setError('Название не может быть пустым')
      return
    }
    if (value === task.title) {
      setEditingId(null)
      return
    }

    try {
      const updated = await updateTask(task.id, { title: value })
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? updated : item)),
      )
      setEditingId(null)
      setError('')
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  async function handleDelete(task: Task) {
    try {
      await deleteTask(task.id)
      setTasks((current) => current.filter((item) => item.id !== task.id))
      setError('')
    } catch (problem) {
      setError(errorMessage(problem))
    }
  }

  return (
    <main className="app">
      <h1>Задачи</h1>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Что нужно сделать?"
          aria-label="Название задачи"
        />
        <button type="submit">Добавить</button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="empty">Загрузка…</p>
      ) : tasks.length === 0 ? (
        <p className="empty">Пока пусто — добавь первую задачу.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => handleToggle(task)}
                aria-label={
                  task.done ? 'Вернуть в работу' : 'Отметить выполненной'
                }
              />

              {editingId === task.id ? (
                <>
                  <input
                    className="edit-input"
                    type="text"
                    name="title"
                    value={editingTitle}
                    autoFocus
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') void saveEdit(task)
                      if (event.key === 'Escape') setEditingId(null)
                    }}
                    aria-label="Новое название задачи"
                  />
                  <button type="button" onClick={() => void saveEdit(task)}>
                    Сохранить
                  </button>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setEditingId(null)}
                  >
                    Отмена
                  </button>
                </>
              ) : (
                <>
                  <span className="title" onDoubleClick={() => startEdit(task)}>
                    {task.title}
                  </span>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => startEdit(task)}
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    className="ghost danger"
                    onClick={() => void handleDelete(task)}
                  >
                    Удалить
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
