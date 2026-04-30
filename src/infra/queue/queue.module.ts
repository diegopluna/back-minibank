import { Module } from '@nestjs/common'
import { BullModule } from '@nestjs/bullmq'
import { ConfigService } from '@nestjs/config'
import { CREATE_BANK_ACCOUNT_QUEUE } from './jobs/create-bank-account.job.js'
import { CreateBankAccountProcessor } from './processors/create-bank-account.processor.js'
import { DatabaseModule } from '../database/database.module.js'

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.get<string>('REDIS_URL'),
        },
      }),
    }),
    BullModule.registerQueue({
      name: CREATE_BANK_ACCOUNT_QUEUE,
    }),
    DatabaseModule,
  ],
  providers: [CreateBankAccountProcessor],
  exports: [BullModule],
})
export class QueueModule {}
