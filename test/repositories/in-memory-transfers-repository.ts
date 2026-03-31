import { TransfersRepository } from '@/domain/bank/application/repositories/transfers-repository'
import { Transfer } from '@/domain/bank/enterprise/entities/transfer'

export class InMemoryTransfersRepository implements TransfersRepository {
  public items: Transfer[] = []

  async create(transfer: Transfer) {
    this.items.push(transfer)
  }

  async findManyByAccountId(accountId: string) {
    return this.items.filter(
      (item) =>
        item.fromAccountId.toString() === accountId ||
        item.toAccountId.toString() === accountId,
    )
  }
}
