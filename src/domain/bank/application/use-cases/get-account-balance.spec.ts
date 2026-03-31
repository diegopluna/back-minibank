import { faker } from '@faker-js/faker'
import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { makeAccount } from 'test/factories/make-account.js'
import { GetAccountBalanceUseCase } from './get-account-balance.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let sut: GetAccountBalanceUseCase

describe('Get Account Balance', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    sut = new GetAccountBalanceUseCase(inMemoryAccountsRepository)
  })

  it('should be able to get an account balance', async () => {
    const account = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 999999 }),
      balance: 8750,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      accountNumber: account.accountNumber,
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.accountNumber).toEqual(account.accountNumber)
      expect(result.value.balance).toEqual(8750)
    }
  })

  it('should not be able to get balance of an unknown account', async () => {
    const result = await sut.execute({
      accountNumber: 999999,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AccountNotFoundError)
    }
  })
})
