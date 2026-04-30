import { AsyncLocalStorage } from 'node:async_hooks'
import { TransactionManager } from '@/domain/bank/application/gateways/transaction-manager.js'
import { PrismaService } from './prisma.service.js'

const asyncLocalStorage = new AsyncLocalStorage<PrismaService>()

export class PrismaTransactionManager implements TransactionManager {
  constructor(private prisma: PrismaService) {}

  async runInTransaction<T>(callback: () => Promise<T>): Promise<T> {
    return this.prisma.$transaction(
      async (tx) => {
        return asyncLocalStorage.run(
          tx as unknown as PrismaService,
          callback,
        )
      },
      { maxWait: 5000, timeout: 10000 },
    )
  }
}

export function getClient(prisma: PrismaService): PrismaService {
  return asyncLocalStorage.getStore() ?? prisma
}
