import { AccountsRepository } from '@/domain/bank/application/repositories/accounts-repository.js'
import { Account } from '@/domain/bank/enterprise/entities/account.js'
import { PrismaBankAccountMapper } from '../mappers/prisma-bank-account-mapper.js'
import { PrismaService } from '../prisma.service.js'

export class PrismaAccountsRepository implements AccountsRepository {
  constructor(private prisma: PrismaService) {}

  async create(account: Account): Promise<void> {
    await this.prisma.bankAccount.create({
      data: PrismaBankAccountMapper.toPrisma(account),
    })
  }

  async save(account: Account): Promise<void> {
    await this.prisma.bankAccount.update({
      where: { id: account.id.toString() },
      data: {
        balance: account.balance,
        updatedAt: account.updatedAt,
      },
    })
  }

  async findById(id: string): Promise<Account | null> {
    const bankAccount = await this.prisma.bankAccount.findUnique({
      where: { id },
    })

    if (!bankAccount) {
      return null
    }

    return PrismaBankAccountMapper.toDomain(bankAccount)
  }

  async findByAccountNumber(accountNumber: number): Promise<Account | null> {
    const bankAccount = await this.prisma.bankAccount.findUnique({
      where: { accountNumber },
    })

    if (!bankAccount) {
      return null
    }

    return PrismaBankAccountMapper.toDomain(bankAccount)
  }

  async getNextAccountNumber(): Promise<number> {
    const lastAccount = await this.prisma.bankAccount.findFirst({
      orderBy: { accountNumber: 'desc' },
      select: { accountNumber: true },
    })

    return lastAccount ? lastAccount.accountNumber + 1 : 1
  }
}
