import { Account } from '../../enterprise/entities/account'

export interface AccountsRepository {
  create(account: Account): Promise<void>
}
