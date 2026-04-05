import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import {
  Account,
  AccountProps,
} from '@/domain/bank/enterprise/entities/account.js'
import { faker } from '@faker-js/faker'

export function makeAccount(override: Partial<AccountProps> = {}) {
  const account = Account.create({
    accountNumber: faker.number.int({ min: 1, max: 999999 }),
    customerId: new UniqueEntityID(),
    balance: 5000,
    ...override,
  })

  return account
}
