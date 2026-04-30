import { Account } from '../../enterprise/entities/account.js'

export interface AccountsRepository {
  create(account: Account): Promise<void>
  save(account: Account): Promise<void>
  findById(id: string): Promise<Account | null>
  findByAccountNumber(accountNumber: number): Promise<Account | null>
  findByAccountNumberForUpdate(accountNumber: number): Promise<Account | null>
  getNextAccountNumber(): Promise<number>
}
