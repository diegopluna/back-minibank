import { AccountsRepository } from '@/domain/bank/application/repositories/accounts-repository'
import { Account } from '@/domain/bank/enterprise/entities/account'

export class InMemoryAccountsRepository implements AccountsRepository {
  public items: Account[] = []

  async create(account: Account) {
    this.items.push(account)
  }
}
