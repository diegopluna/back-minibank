import { EnvService } from './env/env.service.js'
import { createTestingModule } from '@test/nest/create-testing-module.js'

describe('AppModule', () => {
  beforeEach(() => {
    process.env.PORT = '3333'
    process.env.DATABASE_URL =
      'postgres://postgres:postgres@localhost:5432/minibank'
    process.env.SESSION_SECRET = 'super-secret-session'
    process.env.KEYCLOAK_BASE_URL = 'https://auth.minibank.local'
    process.env.KEYCLOAK_REALM = 'minibank'
    process.env.KEYCLOAK_CLIENT_ID = 'minibank-web'
    process.env.KEYCLOAK_CLIENT_SECRET = 'super-secret-client'
    process.env.FRONTEND_APP_URL = 'https://app.minibank.local'
  })

  it('should compile the Nest application module and expose validated env', async () => {
    const { AppModule } = await import('./app.module.js')

    const moduleRef = await createTestingModule([AppModule])

    const envService = moduleRef.get(EnvService)

    expect(envService.get('PORT')).toBe(3333)
    expect(envService.get('DATABASE_URL')).toBe(
      'postgres://postgres:postgres@localhost:5432/minibank',
    )
  })
})
