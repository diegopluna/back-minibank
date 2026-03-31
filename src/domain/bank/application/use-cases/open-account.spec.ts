import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { OpenAccountUseCase } from './open-account.js'
import { InMemoryCustomersRepository } from 'test/repositories/in-memory-customers-repository.js'
import { makeCustomer } from 'test/factories/make-customer.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'
import { faker } from '@faker-js/faker'
import { CPFAlreadyInUse } from './errors/cpf-already-in-use.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { EmailAlreadyInUse } from './errors/email-already-in-use.js'

let inMemoryCustomersRepository: InMemoryCustomersRepository
let inMemoryAccountsRepository: InMemoryAccountsRepository
let sut: OpenAccountUseCase

describe('Open an Account', () => {
  beforeEach(() => {
    inMemoryCustomersRepository = new InMemoryCustomersRepository()
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    sut = new OpenAccountUseCase(
      inMemoryCustomersRepository,
      inMemoryAccountsRepository,
    )
  })

  it('should be able to open an account', async () => {
    const customer = makeCustomer()
    const result = await sut.execute({
      name: customer.name,
      cpf: customer.cpf,
      address: customer.address,
      email: customer.email,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.account.balance).toEqual(5000)
      expect(result.value.account.accountNumber).toEqual(1)
      expect(inMemoryCustomersRepository.items).toContain(result.value.customer)
      expect(inMemoryAccountsRepository.items).toContain(result.value.account)
    }
  })

  it('should not be able to open an account with a cpf already in use', async () => {
    const customer = makeCustomer()

    await inMemoryCustomersRepository.create(customer)

    const result = await sut.execute({
      name: faker.person.fullName(),
      cpf: customer.cpf,
      address: faker.location.streetAddress(),
      email: Email.create(faker.internet.email()),
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(CPFAlreadyInUse)
    }

    expect(inMemoryCustomersRepository.items).toHaveLength(1)
    expect(inMemoryAccountsRepository.items).toHaveLength(0)
  })

  it('should not be able to open an account with an email already in use', async () => {
    const customer = makeCustomer()

    await inMemoryCustomersRepository.create(customer)

    const result = await sut.execute({
      name: faker.person.fullName(),
      cpf: Cpf.create('802.420.760-50'),
      address: faker.location.streetAddress(),
      email: customer.email,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(EmailAlreadyInUse)
    }

    expect(inMemoryCustomersRepository.items).toHaveLength(1)
    expect(inMemoryAccountsRepository.items).toHaveLength(0)
  })
})
