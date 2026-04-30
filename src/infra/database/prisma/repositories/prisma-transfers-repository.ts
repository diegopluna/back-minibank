import { TransfersRepository } from '@/domain/bank/application/repositories/transfers-repository.js'
import { Transfer } from '@/domain/bank/enterprise/entities/transfer.js'
import { PrismaTransferMapper } from '../mappers/prisma-transfer-mapper.js'
import { PrismaService } from '../prisma.service.js'
import { getClient } from '../prisma-transaction-manager.js'

export class PrismaTransfersRepository implements TransfersRepository {
  constructor(private prisma: PrismaService) {}

  async create(transfer: Transfer): Promise<void> {
    await getClient(this.prisma).bankTransfer.create({
      data: PrismaTransferMapper.toPrisma(transfer),
    })
  }

  async findManyByAccountId(accountId: string): Promise<Transfer[]> {
    const transfers = await getClient(this.prisma).bankTransfer.findMany({
      where: {
        OR: [{ fromAccountId: accountId }, { toAccountId: accountId }],
      },
      orderBy: { createdAt: 'desc' },
    })

    return transfers.map(PrismaTransferMapper.toDomain)
  }
}
