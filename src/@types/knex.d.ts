// eslint-disable-next-line
import { Knex } from 'knex'
import type { Meal } from '../interfaces/IMeal'
import type { User } from '../interfaces/iUser'

declare module 'knex/types/tables' {
  export interface Tables {
    users: User
    meals: Meal
  }
}
