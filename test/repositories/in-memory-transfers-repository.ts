import { TransfersRepository } from '../../src/domain/accounts/application/repositories/transfers-repository.js'
import type { Transfer } from '../../src/domain/accounts/enterprise/entities/transfer.js'

export class InMemoryTransfersRepository extends TransfersRepository {
  public items: Transfer[] = []

  create(transfer: Transfer): Promise<void> {
    this.items.push(transfer)
    return Promise.resolve()
  }

  findById(id: string): Promise<Transfer | null> {
    const transfer = this.items.find((item) => item.id === id)
    return Promise.resolve(transfer ?? null)
  }
}
