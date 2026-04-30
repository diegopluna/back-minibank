import type { TransactionManager } from '@/domain/bank/application/gateways/transaction-manager.js'

export class InMemoryTransactionManager implements TransactionManager {
  async runInTransaction<T>(callback: () => Promise<T>): Promise<T> {
    return callback()
  }
}
