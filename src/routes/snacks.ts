import type { FastifyInstance } from 'fastify'
import { knex } from '../database'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { checkUserIdExists } from '../middleware/check-user-id-exists'

export async function snacksRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (request) => {
    console.log(`${request.method}`)
  })

  // created snack
  app.post(
    '/',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // eslint-disable-next-line
    let userID = request.cookies.userId
      // eslint-enable-next-line

      const createSnackBodySchema = z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        isDiet: z.boolean(),
      })

      // received for request body
      const { title, description, date, isDiet } = createSnackBodySchema.parse(
        request.body,
      )

      // insert into to table snacks
      await knex('snacks').insert({
        id: randomUUID(),
        title,
        description,
        date,
        isDiet,
        userID,
      })

      return reply.status(204).send('Snack created')
    },
  )

  // get snacks created for user
  app.get('/', async (request, reply) => {
    // eslint-disable-next-line
    let userID = request.cookies.userId
    // eslint-enable-next-line

    console.log(userID)
    if (!userID) {
      return reply.status(404).send('Session not created')
    }
    const snacks = await knex('snacks').where('userID', userID)

    return { snacks }
  })

  // update snack
  app.put(
    '/:id',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // received for request params
      const idSnackParamsSchema = z.object({
        id: z.string(),
      })

      const { id } = idSnackParamsSchema.parse(request.params)

      // received for request body

      const editSnackBodySchema = z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        date: z.string().optional(),
        isDiet: z.boolean().optional(),
      })

      const { title, description, date, isDiet } = editSnackBodySchema.parse(
        request.body,
      )

      // get snack in database
      const snack = await knex('snacks').where({ id }).first()

      if (!snack) {
        return reply.status(404).send('Snack not found')
      }

      // aply updates attribuites in variavel updatedSnack
      const updatedSnack = {
        id: snack.id,
        title: title ?? snack.title,
        description: description ?? snack.description,
        date: date ?? snack.date,
        isDiet: isDiet ?? snack.isDiet,
        userID: snack.userID,
      }

      // insert new updated snack in databas
      await knex('snacks').where({ id }).update(updatedSnack)

      return reply.status(204).send('Updated sucessful')
    },
  )

  // delete snack
  app.delete(
    '/:id',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // received id in request params
      const idSnackParamsSchema = z.object({
        id: z.string(),
      })

      const { id } = idSnackParamsSchema.parse(request.params)

      await knex('snacks').where({ id }).delete()

      reply.status(204).send('Snack deleted!')
    },
  )
}
