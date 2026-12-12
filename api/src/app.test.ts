import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from './app'

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok' })
  })
})

describe('POST /api/tasks', () => {
  it('rejects an empty title', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ title: '   ' })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: 'title is required' })
  })
})
