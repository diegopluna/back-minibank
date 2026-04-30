import { AccountsRepository } from '@/domain/bank/application/repositories/accounts-repository.js'
import { Account } from '@/domain/bank/enterprise/entities/account.js'

export class InMemoryAccountsRepository implements AccountsRepository {
  public items: Account[] = []

  async create(account: Account) {
    this.items.push(account)
  }

  async save(account: Account) {
    const index = this.items.findIndex(
      (item) => item.id.toString() === account.id.toString(),
    )
    this.items[index] = account
  }

  async findByAccountNumber(accountNumber: number) {
    return (
      this.items.find((item) => item.accountNumber === accountNumber) ?? null
    )
  }

  async findByAccountNumberForUpdate(accountNumber: number) {
    return this.findByAccountNumber(accountNumber)
  }

  async findById(id: string) {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async getNextAccountNumber() {
    return this.items.length + 1
  }
}
