import 'dotenv/config'
import { NestFactory } from '@nestjs/core'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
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

  const swaggerConfig = new DocumentBuilder()
    .setTitle('MiniBank API')
    .setDescription('API para o sistema bancário MiniBank')
    .setVersion('1.0')
    .addBearerAuth()
    .build()

  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('api/docs', app, document)

  await app.listen(port)
}
void bootstrap()
