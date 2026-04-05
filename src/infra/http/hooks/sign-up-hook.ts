import type { PrismaService } from '../../database/prisma/prisma.service.js'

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

export function buildBankCustomerDatabaseHooks(prisma: PrismaService) {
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

          const existingAccount = await prisma.bankAccount.findFirst({
            where: { customerId: user.id },
          })

          if (existingAccount) {
            return
          }

          await prisma.bankAccount.create({
            data: {
              accountNumber: Number(user.username),
              balance: 5000,
              customerId: user.id,
            },
          })
        },
      },
    },
  }
}
