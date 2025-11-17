import {
  expect,
  test,
  beforeAll,
  afterAll,
  it,
  describe,
  beforeEach,
} from 'vitest'
import { execSync } from 'node:child_process'
import request from 'supertest'
import { app } from '../app'

describe('Users routes', () => {
  beforeAll(async () => {
    execSync('npm run knex migrate:rollback --all')
    execSync('npm run knex migrate:latest')
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to create a new user', async () => {
    await request(app.server)
      .post('/users')
      .send({
        name: 'teste',
        email: 'teste@teste.com',
        password: 'teste123',
      })
      .expect(201)
  })

  it('should be able to create a new session', async () => {
    await request(app.server)
      .post('/users')
      .send({
        name: 'teste',
        email: 'teste@teste.com',
        password: 'teste123',
      })
      .expect(201)

    const response = await request(app.server)
      .post('/users/session')
      .send({
        email: 'teste@teste.com',
        password: 'teste123',
      })
      .expect(201)

    const cookies = await response.get('Set-Cookie')

    expect(cookies).toBeDefined()
    expect(cookies.some((c) => c.includes('userId'))).toBe(true)
  })
})
