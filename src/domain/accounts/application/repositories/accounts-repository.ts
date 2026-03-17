import type { Account } from '../../enterprise/entities/account.js'
import type { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import type { Email } from '../../enterprise/entities/value-objects/email.js'

export abstract class AccountsRepository {
  abstract create(account: Account): Promise<void>
  abstract save(account: Account): Promise<void>
  abstract findById(id: string): Promise<Account | null>
  abstract findByCpf(cpf: Cpf): Promise<Account | null>
  abstract findByEmail(email: Email): Promise<Account | null>
  abstract findByAccountNumber(accountNumber: string): Promise<Account | null>
}
