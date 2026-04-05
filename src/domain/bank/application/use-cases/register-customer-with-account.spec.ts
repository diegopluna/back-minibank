import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryCustomersRepository } from 'test/repositories/in-memory-customers-repository.js'
import { RegisterCustomerWithAccountUseCase } from './register-customer-with-account.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { AuthGateway } from '../gateways/auth-gateway.js'
import { User as PrismaUser } from '@/infra/generated/prisma/client.js'
import { makeCustomer } from 'test/factories/make-customer.js'

class FakeAuthGateway implements AuthGateway {
  public createdUsers: PrismaUser[] = []

  async createCustomerUser(input: {
    name: string
    email: string
    password: string
    username: string
    cpf: string
    address: string
  }): Promise<PrismaUser> {
    const user: PrismaUser = {
      id: `user-${this.createdUsers.length + 1}`,
      name: input.name,
      email: input.email,
      emailVerified: false,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      username: input.username,
      displayUsername: null,
      role: 'customer',
      banned: false,
      banReason: null,
      banExpires: null,
      address: input.address,
      cpf: input.cpf,
    }

    this.createdUsers.push(user)

    return user
  }
}

describe('Register Customer With Account', () => {
  let customersRepository: InMemoryCustomersRepository
  let accountsRepository: InMemoryAccountsRepository
  let authGateway: FakeAuthGateway
  let sut: RegisterCustomerWithAccountUseCase

  beforeEach(() => {
    customersRepository = new InMemoryCustomersRepository()
    accountsRepository = new InMemoryAccountsRepository()
    authGateway = new FakeAuthGateway()
    sut = new RegisterCustomerWithAccountUseCase(
      customersRepository,
      accountsRepository,
      authGateway,
    )
  })

  it('creates the auth user and the bank account', async () => {
    const result = await sut.execute({
      name: 'Ana Souza',
      cpf: Cpf.create('529.982.247-25'),
      address: 'Rua A, 123',
      email: Email.create('ana@example.com'),
      password: '12345678',
    })

    expect(result.isRight()).toBe(true)
    expect(authGateway.createdUsers).toHaveLength(1)
    expect(accountsRepository.items).toHaveLength(1)

    if (result.isRight()) {
      expect(result.value.customer.id.toString()).toEqual('user-1')
      expect(result.value.account.accountNumber).toEqual(1)
      expect(result.value.account.customerId.toString()).toEqual('user-1')
    }
  })

  it('rejects duplicate cpf', async () => {
    customersRepository.items.push(
      makeCustomer({
        cpf: Cpf.create('529.982.247-25'),
        email: Email.create('existing@example.com'),
      }),
    )

    const result = await sut.execute({
      name: 'Ana Souza',
      cpf: Cpf.create('529.982.247-25'),
      address: 'Rua A, 123',
      email: Email.create('ana@example.com'),
      password: '12345678',
    })

    expect(result.isLeft()).toBe(true)
    expect(authGateway.createdUsers).toHaveLength(0)
    expect(accountsRepository.items).toHaveLength(0)
  })

  it('rejects duplicate email', async () => {
    customersRepository.items.push(
      makeCustomer({
        cpf: Cpf.create('802.420.760-50'),
        email: Email.create('ana@example.com'),
      }),
    )

    const result = await sut.execute({
      name: 'Ana Souza',
      cpf: Cpf.create('529.982.247-25'),
      address: 'Rua A, 123',
      email: Email.create('ana@example.com'),
      password: '12345678',
    })

    expect(result.isLeft()).toBe(true)
    expect(authGateway.createdUsers).toHaveLength(0)
    expect(accountsRepository.items).toHaveLength(0)
  })
})
