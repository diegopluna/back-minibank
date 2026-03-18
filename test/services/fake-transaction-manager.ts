import { TransactionManager } from '@/core/application/transaction-manager.js'

export class FakeTransactionManager extends TransactionManager {
  public executions = 0

  async run<T>(callback: () => Promise<T>): Promise<T> {
    this.executions += 1
    return callback()
  }
}
