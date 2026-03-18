import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module.js'
import { DatabaseModule } from './database/database.module.js'
import { envSchema } from './env/env.js'
import { EnvModule } from './env/env.module.js'
import { HttpModule } from './http/http.module.js'
import { IdentityModule } from './identity/identity.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env) => envSchema.parse(env),
    }),
    EnvModule,
    DatabaseModule,
    IdentityModule,
    AuthModule,
    HttpModule,
  ],
})
export class AppModule {}
