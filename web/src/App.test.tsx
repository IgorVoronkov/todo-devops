import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import App from './App'
import { createTask, listTasks } from './api'

vi.mock('./api', () => ({
  listTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}))

const mockedListTasks = vi.mocked(listTasks)
const mockedCreateTask = vi.mocked(createTask)

it('adds a task', async () => {
  mockedListTasks.mockResolvedValue([])
  mockedCreateTask.mockResolvedValue({
    id: 1,
    title: 'Помыть посуду',
    done: false,
    created_at: new Date().toISOString(),
  })

  render(<App />)

  await screen.findByText('Пока пусто — добавь первую задачу.')

  fireEvent.change(screen.getByLabelText('Название задачи'), {
    target: { value: 'Помыть посуду' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Добавить' }))

  await waitFor(() => {
    expect(screen.getByText('Помыть посуду')).toBeTruthy()
  })
  expect(mockedCreateTask).toHaveBeenCalledWith('Помыть посуду')
})
