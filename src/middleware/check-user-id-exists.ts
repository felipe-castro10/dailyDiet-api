import type { FastifyReply, FastifyRequest } from 'fastify'
import { knex } from '../database'

export async function checkUserIdExists(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const userID = request.cookies.userId

  const users = await knex('users')
    .where({
      id: userID,
    })
    .first()

  if (!userID || !users) {
    return reply.status(401).send({
      error: 'Unauthorized',
    })
  }
}
