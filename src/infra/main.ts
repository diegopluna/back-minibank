import 'reflect-metadata'

import { NestFactory } from '@nestjs/core'
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify'
import { AppModule } from './app.module.js'
import { EnvService } from './env/env.service.js'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  )
  const envService = app.get(EnvService)

  await app.listen(envService.get('PORT'))
}

void bootstrap()
