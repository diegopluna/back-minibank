import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository'
import { CreateAccountUseCase } from './create-account'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let sut: CreateAccountUseCase

describe('Create an Account', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    sut = new CreateAccountUseCase(inMemoryAccountsRepository)
  })

  it('should be able to create an account', async () => {
    const { account } = await sut.execute({
      customerId: '1',
      initialBalance: 5000,
    })

    expect(account.balance).toEqual(5000)
  })
})
