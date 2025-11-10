import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { knex } from '../database'
import { z } from 'zod'
import { checkPasswordUser } from '../utils/check-password-user'
import { hash } from 'bcryptjs'

export async function usersRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (request) => {
    console.log(`${request.method}`)
  })

  // create user
  app.post('/', async (request, reply) => {
    const createUsersBodySchema = z.object({
      name: z.string(),
      email: z.string(),
      password: z.string(),
    })

    const { name, email, password } = createUsersBodySchema.parse(request.body)

    const hashPassword = await hash(password, 10)

    await knex('users').insert({
      id: randomUUID(),
      name,
      email,
      password: hashPassword,
    })

    return reply.status(201).send()
  })

  // created session user and saving id in cookies
  app.post('/session', async (request, reply) => {
    const createSessionSchema = z.object({
      email: z.string(),
      password: z.string(),
    })

    const { email, password } = createSessionSchema.parse(request.body)

    const users = await knex('users')
      .where({
        email,
      })
      .first()

    if (!users) {
      return reply.status(404).send('User not found')
    }

    const validPassword = await checkPasswordUser({
      passwordUser: password,
      passwordUserBD: users.password,
    })

    if (!validPassword) {
      return reply.status(404).send('Invalid Password')
    } else {
      reply.cookie('userId', users.id, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })

      return reply.status(201).send('Session created')
    }
  })
}
