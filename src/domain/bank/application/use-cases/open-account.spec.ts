import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { OpenBankAccountUseCase } from './open-account.js'
import { makeCustomer } from 'test/factories/make-customer.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let sut: OpenBankAccountUseCase

describe('Open an Account', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    sut = new OpenBankAccountUseCase(inMemoryAccountsRepository)
  })

  it('should be able to open an account', async () => {
    const customer = makeCustomer()
    const result = await sut.execute({
      customerId: customer.id,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.account.balance).toEqual(5000)
      expect(result.value.account.accountNumber).toEqual(1)
      expect(inMemoryAccountsRepository.items).toContain(result.value.account)
    }
  })
})
