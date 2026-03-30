import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import {
  Account,
  AccountProps,
} from '@/domain/bank/enterprise/entities/account'

export function makeAccount(override: Partial<AccountProps> = {}) {
  const account = Account.create({
    customerId: new UniqueEntityID(),
    balance: 5000,
    ...override,
  })

  return account
}
