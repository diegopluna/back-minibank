import { Account } from '../entities/account'

export interface AccountsRepository {
  create(account: Account): Promise<void>
}
