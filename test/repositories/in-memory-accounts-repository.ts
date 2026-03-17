import { AccountsRepository } from '../../src/domain/accounts/application/repositories/accounts-repository.js'
import type { Account } from '../../src/domain/accounts/enterprise/entities/account.js'
import type { Cpf } from '../../src/domain/accounts/enterprise/entities/value-objects/cpf.js'
import type { Email } from '../../src/domain/accounts/enterprise/entities/value-objects/email.js'

export class InMemoryAccountsRepository extends AccountsRepository {
  public items: Account[] = []

  create(account: Account): Promise<void> {
    this.items.push(account)
    return Promise.resolve()
  }

  save(account: Account): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === account.id)

    if (itemIndex >= 0) {
      this.items[itemIndex] = account
    }

    return Promise.resolve()
  }

  findById(id: string): Promise<Account | null> {
    const account = this.items.find((item) => item.id === id)
    return Promise.resolve(account ?? null)
  }

  findByCpf(cpf: Cpf): Promise<Account | null> {
    const account = this.items.find((item) => item.cpf.equals(cpf))
    return Promise.resolve(account ?? null)
  }

  findByEmail(email: Email): Promise<Account | null> {
    const account = this.items.find((item) => item.email.equals(email))
    return Promise.resolve(account ?? null)
  }

  findByAccountNumber(accountNumber: string): Promise<Account | null> {
    const account = this.items.find(
      (item) => item.accountNumber === accountNumber,
    )
    return Promise.resolve(account ?? null)
  }
}
