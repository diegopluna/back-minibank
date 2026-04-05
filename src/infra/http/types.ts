import type { UserSession } from '@thallesp/nestjs-better-auth'

export type AppSession = UserSession & {
  user: UserSession['user'] & {
    username?: string
  }
}
