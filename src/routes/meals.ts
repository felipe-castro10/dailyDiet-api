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

      if (!userID) {
        return reply.status(404).send('Session not created')
      }

      const meals = await knex('meals').where('userID', userID)

      if (!meals.length) {
        return reply.status(404).send('Meals not found!')
      }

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

      // eslint-disable-next-line
    let userID = request.cookies.userId
      // eslint-enable-next-line

      const { id } = idMealParamsSchema.parse(request.params)

      const meal = await knex('meals').where({ id }).first()

      if (userID !== meal.userID) {
        return reply.status(404).send('User unauthorized')
      }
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

      await knex('meals').where({ id }).delete()

      reply.status(204).send()
    },
  )

  // get metrics user
  app.get(
    '/metrics',
    {
      preHandler: [checkUserIdExists],
    },
    async (request, reply) => {
      // eslint-disable-next-line
    let userID = request.cookies.userId
      // eslint-enable-next-line
      const meals = await knex('meals').where({ userID }).orderBy('date', 'asc')

      if (!meals.length) {
        return reply.status(404).send('Meals not found!')
      }

      // get total meals with diet for user
      const dietMeals = meals.filter((m) => m.isDiet)
      // get total emals with no diet for user
      const noDietMeals = meals.filter((m) => !m.isDiet)

      // eslint-disable-next-line

      // calc best seguence meals
      let bestSequence = 0
      let currentSequence = 0
      let tempSequence: any[] = []
      let bestSequenceMeals: any[] = []

      for (const meal of meals) {
        if (meal.isDiet) {
          currentSequence++
          tempSequence.push(meal)

          if (currentSequence > bestSequence) {
            bestSequence = currentSequence
            bestSequenceMeals = [...tempSequence]
          }
        } else {
          currentSequence = 0
          tempSequence = []
        }
      }

      // struct sumary
      const metrics = {
        totalMeals: meals.length,
        dietMeals: {
          count: dietMeals.length,
          meals: dietMeals,
        },
        noDietMeals: {
          count: noDietMeals.length,
          meals: noDietMeals,
        },
        bestSequenceDiet: {
          count: bestSequence,
          meals: bestSequenceMeals,
        },
      }

      return { metrics }
    },
  )
}
