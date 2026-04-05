import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { Transfer } from '@/domain/bank/enterprise/entities/transfer.js'
import {
  BankTransfer as PrismaBankTransfer,
  Prisma,
} from '@/infra/generated/prisma/client.js'

export class PrismaTransferMapper {
  static toDomain(raw: PrismaBankTransfer): Transfer {
    return Transfer.create(
      {
        fromAccountId: new UniqueEntityID(raw.fromAccountId),
        toAccountId: new UniqueEntityID(raw.toAccountId),
        amount: raw.amount,
        createdAt: raw.createdAt,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(transfer: Transfer): Prisma.BankTransferUncheckedCreateInput {
    return {
      id: transfer.id.toString(),
      fromAccountId: transfer.fromAccountId.toString(),
      toAccountId: transfer.toAccountId.toString(),
      amount: transfer.amount,
      createdAt: transfer.createdAt,
    }
  }
}
