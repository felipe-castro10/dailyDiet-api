import type { FastifyInstance } from 'fastify'
import { knex } from '../database'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { checkUserIdExists } from '../middleware/check-user-id-exists'

export async function mealsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (request) => {
    console.log(`${request.method}`)
  })

  // created meals
  app.post(
    '/',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // eslint-disable-next-line
    let userID = request.cookies.userId
      // eslint-enable-next-line

      const createMealsBodySchema = z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        isDiet: z.boolean(),
      })

      // received for request body
      const { title, description, date, isDiet } = createMealsBodySchema.parse(
        request.body,
      )

      // insert into to table meals
      await knex('meals').insert({
        id: randomUUID(),
        title,
        description,
        date,
        isDiet,
        userID,
      })

      return reply.status(204).send('Meal created')
    },
  )

  // get meals created for user
  app.get(
    '/',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // eslint-disable-next-line
    let userID = request.cookies.userId
      // eslint-enable-next-line

      console.log(userID)
      if (!userID) {
        return reply.status(404).send('Session not created')
      }
      const meals = await knex('meals').where('userID', userID)

      return { meals }
    },
  )

  app.get(
    '/:id',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // received for request params
      const idMealParamsSchema = z.object({
        id: z.string(),
      })

      const { id } = idMealParamsSchema.parse(request.params)

      const meal = await knex('meals').where({ id }).first()

      return { meal }
    },
  )

  // updatedMeal
  app.put(
    '/:id',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // received for request params
      const idMealParamsSchema = z.object({
        id: z.string(),
      })

      const { id } = idMealParamsSchema.parse(request.params)

      // received for request body

      const editMealBodySchema = z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        date: z.string().optional(),
        isDiet: z.boolean().optional(),
      })

      const { title, description, date, isDiet } = editMealBodySchema.parse(
        request.body,
      )

      // getdMeal in database
      const meal = await knex('meals').where({ id }).first()

      if (!meal) {
        return reply.status(404).send('Meal not found')
      }

      // aply updates attribuites in variavel updatedMeal
      const updatedMeal = {
        id: meal.id,
        title: title ?? meal.title,
        description: description ?? meal.description,
        date: date ?? meal.date,
        isDiet: isDiet ?? meal.isDiet,
        userID: meal.userID,
      }

      // insert new updated meal in databas
      await knex('meals').where({ id }).update(updatedMeal)

      return reply.status(204).send('Updated sucessful')
    },
  )

  // deletedMeal
  app.delete(
    '/:id',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // received id in request params
      const idMealParamsSchema = z.object({
        id: z.string(),
      })

      const { id } = idMealParamsSchema.parse(request.params)

      await knex('snacks').where({ id }).delete()

      reply.status(204).send()
    },
  )
}
