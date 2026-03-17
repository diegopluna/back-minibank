import type { StatementEntry } from '../../enterprise/entities/statement-entry.js'

export abstract class StatementEntriesRepository {
  abstract create(entry: StatementEntry): Promise<void>
  abstract findManyByAccountId(accountId: string): Promise<StatementEntry[]>
}
