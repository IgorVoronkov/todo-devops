export type Task = {
  id: number
  title: string
  done: boolean
  created_at: string
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(body?.error ?? `Request failed with ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export function listTasks() {
  return request<Task[]>('/api/tasks')
}

export function createTask(title: string) {
  return request<Task>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export function updateTask(
  id: number,
  patch: { title?: string; done?: boolean },
) {
  return request<Task>(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export function deleteTask(id: number) {
  return request<void>(`/api/tasks/${id}`, { method: 'DELETE' })
}
