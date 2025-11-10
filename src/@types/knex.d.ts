// eslint-disable-next-line
import { Knex } from 'knex'
import type { Snack } from '../interfaces/iSnack'
import type { User } from '../interfaces/iUser'

declare module 'knex/types/tables' {
  export interface Tables {
    users: User
    snacks: Snack
  }
}
