import { z } from 'zod'

export const envSchema = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.url().optional().default('redis://localhost:6379'),
  PORT: z.coerce.number().optional().default(3333),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  BETTER_AUTH_TRUSTED_ORIGIN: z.url(),

  MANAGER_EMAIL: z.email(),
  MANAGER_PASSWORD: z.string().min(8),
  MANAGER_NAME: z.string().min(1),
  MANAGER_USERNAME: z.string().min(1),
})

export type Env = z.infer<typeof envSchema>
