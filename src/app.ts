import fastify from 'fastify'
import cookie from '@fastify/cookie'

import { snacksRoutes } from './routes/snacks'
import { usersRoutes } from './routes/users'

export const app = fastify()

app.register(cookie)

app.register(snacksRoutes, {
  prefix: 'snacks',
})

app.register(usersRoutes, {
  prefix: 'users',
})
