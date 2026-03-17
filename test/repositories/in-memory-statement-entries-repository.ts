import { StatementEntriesRepository } from '@/domain/accounts/application/repositories/statement-entries-repository.js'
import type { StatementEntry } from '@/domain/accounts/enterprise/entities/statement-entry.js'

export class InMemoryStatementEntriesRepository extends StatementEntriesRepository {
  public items: StatementEntry[] = []

  create(entry: StatementEntry): Promise<void> {
    this.items.push(entry)
    return Promise.resolve()
  }

  findManyByAccountId(accountId: string): Promise<StatementEntry[]> {
    return Promise.resolve(
      this.items.filter((item) => item.accountId === accountId),
    )
  }
}
