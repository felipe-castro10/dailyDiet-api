import {
  expect,
  test,
  beforeAll,
  afterAll,
  it,
  describe,
  beforeEach,
  should,
} from 'vitest'
import { execSync } from 'node:child_process'
import request from 'supertest'
import { app } from '../app'

describe('Meals routes', () => {
  beforeAll(async () => {
    execSync('npm run knex migrate:rollback --all')
    execSync('npm run knex migrate:latest')
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to create a new Meal', async () => {
    await request(app.server).post('/users').send({
      name: 'teste',
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const response = await request(app.server).post('/users/session').send({
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const cookies = await response.get('Set-Cookie')

    await request(app.server)
      .post('/meals')
      .set('Cookie', cookies)
      .send({
        title: 'teste',
        description: 'teste teste teste',
        date: '19-08-2025:15:00',
        isDiet: true,
      })
      .expect(204)
  })

  it('should be able to get list meals create for user', async () => {
    await request(app.server).post('/users').send({
      name: 'teste',
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const response = await request(app.server).post('/users/session').send({
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const cookies = await response.get('Set-Cookie')

    await request(app.server).post('/meals').set('Cookie', cookies).send({
      title: 'teste',
      description: 'teste teste teste',
      date: '19-08-2025:15:00',
      isDiet: true,
    })

    const listMealsResponse = await request(app.server)
      .get('/meals')
      .set('Cookie', cookies)
      .expect(200)

    expect(listMealsResponse.body.meals[0]).toHaveProperty('title', 'teste')
  })

  it('should be able to get specific meal create for user', async () => {
    await request(app.server).post('/users').send({
      name: 'teste',
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const response = await request(app.server).post('/users/session').send({
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const cookies = await response.get('Set-Cookie')

    const listMealsResponse = await request(app.server)
      .get('/meals')
      .set('Cookie', cookies)
      .expect(200)

    const idMeal = listMealsResponse.body.meals[0]?.id

    const meal = await request(app.server)
      .get(`/meals/${idMeal}`)
      .set('Cookie', cookies)
      .expect(200)

    expect(meal.body.meal).toHaveProperty('id')
  })

  it('should be able to user edit meal', async () => {
    await request(app.server).post('/users').send({
      name: 'teste',
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const response = await request(app.server).post('/users/session').send({
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const cookies = await response.get('Set-Cookie')

    const listMealsResponse = await request(app.server)
      .get('/meals')
      .set('Cookie', cookies)
      .expect(200)

    const idMeal = listMealsResponse.body.meals[0]?.id

    await request(app.server)
      .put(`/meals/${idMeal}`)
      .set('Cookie', cookies)
      .send({
        title: 'teste 2',
        description: 'teste teste teste 2',
      })
      .expect(204)
  })

  it('should be able to user delete meal', async () => {
    await request(app.server).post('/users').send({
      name: 'teste',
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const response = await request(app.server).post('/users/session').send({
      email: 'teste@teste.com',
      password: 'teste123',
    })

    const cookies = await response.get('Set-Cookie')

    const listMealsResponse = await request(app.server)
      .get('/meals')
      .set('Cookie', cookies)
      .expect(200)

    const idMeal = listMealsResponse.body.meals[0]?.id

    await request(app.server)
      .delete(`/meals/${idMeal}`)
      .set('Cookie', cookies)
      .expect(204)
  })
})
