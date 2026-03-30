import { Account } from '../entities/account'
import { AccountsRepository } from '../repositories/accounts-repository'
import { expect, test } from 'vitest'
import { CreateAccountUseCase } from './create-account'

const fakeAccountsRepository: AccountsRepository = {
  create: async (account: Account) => {
    return
  },
}

test('create an account', async () => {
  const createAccount = new CreateAccountUseCase(fakeAccountsRepository)

  const account = await createAccount.execute({
    customerId: '1',
    initialBalance: 5000,
  })

  expect(account.balance).toEqual(5000)
})
