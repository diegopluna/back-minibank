import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { ConfigService } from '@nestjs/config'
import { Env } from './env/env.js'
import { EnvService } from './env/env.service.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  })
  const envService = app.get(EnvService)
  const port = envService.get('PORT')

  await app.listen(port)
}
void bootstrap()
