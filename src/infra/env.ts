import { z } from 'zod'

export const envSchema = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().optional().default(3333),
  KEYCLOAK_BASE_URL: z.url(),
  KEYCLOAK_REALM: z.string().min(1),
  KEYCLOAK_ISSUER_URL: z.url(),
  KEYCLOAK_JWKS_URL: z.url(),
  KEYCLOAK_API_AUDIENCE: z.string().min(1),
  KEYCLOAK_WEB_CLIENT_ID: z.string().min(1),
  KEYCLOAK_ADMIN_CLIENT_ID: z.string().min(1),
  KEYCLOAK_ADMIN_USERNAME: z.string().min(1),
  KEYCLOAK_ADMIN_PASSWORD: z.string().min(1),
})

export type Env = z.infer<typeof envSchema>
