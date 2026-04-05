import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { Account } from '@/domain/bank/enterprise/entities/account.js'
import {
  BankAccount as PrismaBankAccount,
  Prisma,
} from '@/infra/generated/prisma/client.js'

export class PrismaBankAccountMapper {
  static toDomain(raw: PrismaBankAccount): Account {
    return Account.create(
      {
        accountNumber: raw.accountNumber,
        balance: raw.balance,
        customerId: new UniqueEntityID(raw.customerId),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(account: Account): Prisma.BankAccountUncheckedCreateInput {
    return {
      id: account.id.toString(),
      accountNumber: account.accountNumber,
      balance: account.balance,
      customerId: account.customerId.toString(),
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    }
  }
}
