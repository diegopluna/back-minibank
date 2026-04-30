import { Processor, WorkerHost } from '@nestjs/bullmq'
import { Job } from 'bullmq'
import { PrismaService } from '../../database/prisma/prisma.service.js'
import {
  CREATE_BANK_ACCOUNT_QUEUE,
  type CreateBankAccountJobData,
} from '../jobs/create-bank-account.job.js'

@Processor(CREATE_BANK_ACCOUNT_QUEUE)
export class CreateBankAccountProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super()
  }

  async process(job: Job<CreateBankAccountJobData>): Promise<void> {
    const { userId, accountNumber } = job.data

    const existingAccount = await this.prisma.bankAccount.findFirst({
      where: { customerId: userId },
    })

    if (existingAccount) {
      return
    }

    await this.prisma.bankAccount.create({
      data: {
        accountNumber,
        balance: 5000,
        customerId: userId,
      },
    })
  }
}
