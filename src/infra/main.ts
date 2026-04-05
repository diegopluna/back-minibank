import 'dotenv/config'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { EnvService } from './env/env.service.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  })
  const envService = app.get(EnvService)
  const port = envService.get('PORT')

  app.enableCors({
    origin: envService.get('BETTER_AUTH_TRUSTED_ORIGIN'),
    credentials: true,
  })

  await app.listen(port)
}
void bootstrap()
