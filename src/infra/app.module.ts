import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller.js'
import { AppService } from './app.service.js'
import { PrismaService } from './database/prisma/prisma.service.js'
import { envSchema } from './env/env.js'
import { AuthModule } from '@thallesp/nestjs-better-auth'
import { auth } from './auth/better-auth.js'
import { EnvModule } from './env/env.module.js'
import { SeedManagerService } from './auth/seed-manager.service.js'
import { BankModule } from './http/bank.module.js'
import { QueueModule } from './queue/queue.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    AuthModule.forRoot({
      auth,
      bodyParser: {
        json: { limit: '2mb' },
        urlencoded: { limit: '2mb', extended: true },
        rawBody: true,
      },
    }),
    EnvModule,
    QueueModule,
    BankModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, SeedManagerService],
})
export class AppModule {}
