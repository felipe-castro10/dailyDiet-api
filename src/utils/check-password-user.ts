import { compare } from 'bcryptjs'

interface PasswordData {
  passwordUser: string
  passwordUserBD: string
}

export async function checkPasswordUser({
  passwordUser,
  passwordUserBD,
}: PasswordData) {
  return await compare(passwordUser, passwordUserBD)
}
