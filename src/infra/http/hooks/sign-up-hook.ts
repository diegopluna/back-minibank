import type { PrismaService } from '../../database/prisma/prisma.service.js'
import type { Queue } from 'bullmq'
import {
  CREATE_BANK_ACCOUNT_QUEUE,
  type CreateBankAccountJobData,
} from '../../queue/jobs/create-bank-account.job.js'

export interface BetterAuthUserRecord {
  id: string
  username?: string | null
  cpf?: string | null
  address?: string | null
}

function isBankCustomer(user: BetterAuthUserRecord) {
  return Boolean(user.cpf && user.address)
}

async function getNextAccountNumber(prisma: PrismaService) {
  const lastAccount = await prisma.bankAccount.findFirst({
    orderBy: { accountNumber: 'desc' },
    select: { accountNumber: true },
  })

  return lastAccount ? lastAccount.accountNumber + 1 : 1
}

export function buildBankCustomerDatabaseHooks(
  prisma: PrismaService,
  queue: Queue<CreateBankAccountJobData>,
) {
  return {
    user: {
      create: {
        async before(user: BetterAuthUserRecord & Record<string, unknown>) {
          if (!isBankCustomer(user) || user.username) {
            return
          }

          const nextAccountNumber = await getNextAccountNumber(prisma)

          return {
            data: {
              ...user,
              username: String(nextAccountNumber),
            },
          }
        },
        async after(user: BetterAuthUserRecord & Record<string, unknown>) {
          if (!isBankCustomer(user) || !user.username) {
            return
          }

          await queue.add(CREATE_BANK_ACCOUNT_QUEUE, {
            userId: user.id,
            accountNumber: Number(user.username),
          })
        },
      },
    },
  }
}
