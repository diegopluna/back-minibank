import { AccountsRepository } from '@/domain/bank/application/repositories/accounts-repository.js'
import { Account } from '@/domain/bank/enterprise/entities/account.js'
import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { PrismaBankAccountMapper } from '../mappers/prisma-bank-account-mapper.js'
import { PrismaService } from '../prisma.service.js'
import { getClient } from '../prisma-transaction-manager.js'

export class PrismaAccountsRepository implements AccountsRepository {
  constructor(private prisma: PrismaService) {}

  async create(account: Account): Promise<void> {
    await getClient(this.prisma).bankAccount.create({
      data: PrismaBankAccountMapper.toPrisma(account),
    })
  }

  async save(account: Account): Promise<void> {
    await getClient(this.prisma).bankAccount.update({
      where: { id: account.id.toString() },
      data: {
        balance: account.balance,
        updatedAt: account.updatedAt,
      },
    })
  }

  async findById(id: string): Promise<Account | null> {
    const bankAccount = await getClient(this.prisma).bankAccount.findUnique({
      where: { id },
    })

    if (!bankAccount) {
      return null
    }

    return PrismaBankAccountMapper.toDomain(bankAccount)
  }

  async findByAccountNumber(accountNumber: number): Promise<Account | null> {
    const bankAccount = await getClient(this.prisma).bankAccount.findUnique({
      where: { accountNumber },
    })

    if (!bankAccount) {
      return null
    }

    return PrismaBankAccountMapper.toDomain(bankAccount)
  }

  async findByAccountNumberForUpdate(
    accountNumber: number,
  ): Promise<Account | null> {
    const rows = await getClient(this.prisma).$queryRaw<
      {
        id: string
        accountNumber: number
        balance: number
        customerId: string
        createdAt: Date
        updatedAt: Date
      }[]
    >`SELECT "id", "accountNumber", "balance", "customerId", "createdAt", "updatedAt" FROM bank_accounts WHERE "accountNumber" = ${accountNumber} FOR UPDATE`

    if (!rows || rows.length === 0) {
      return null
    }

    const row = rows[0]
    return Account.create(
      {
        accountNumber: row.accountNumber,
        balance: row.balance,
        customerId: new UniqueEntityID(row.customerId),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      },
      new UniqueEntityID(row.id),
    )
  }

  async getNextAccountNumber(): Promise<number> {
    const lastAccount = await getClient(this.prisma).bankAccount.findFirst({
      orderBy: { accountNumber: 'desc' },
      select: { accountNumber: true },
    })

    return lastAccount ? lastAccount.accountNumber + 1 : 1
  }
}
