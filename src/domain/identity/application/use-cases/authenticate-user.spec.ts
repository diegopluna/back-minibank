import { AppError } from '@/core/errors/app-error.js'
import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import { FakePasswordHasher } from '@test/cryptography/fake-password-hasher.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryManagersRepository } from '@test/repositories/in-memory-managers-repository.js'
import { BootstrapAdminManagerUseCase } from './bootstrap-admin-manager.js'
import { AuthenticateUserUseCase } from './authenticate-user.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryManagersRepository: InMemoryManagersRepository
let fakePasswordHasher: FakePasswordHasher
let sut: AuthenticateUserUseCase

describe('Authenticate user', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryManagersRepository = new InMemoryManagersRepository()
    fakePasswordHasher = new FakePasswordHasher()

    sut = new AuthenticateUserUseCase(
      inMemoryAccountsRepository,
      inMemoryManagersRepository,
      fakePasswordHasher,
    )
  })

  it('should authenticate a customer with account number and password', async () => {
    const account = Account.create({
      name: 'Maria Silva',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: await fakePasswordHasher.hash('secret123'),
      accountNumber: '100000',
      balance: Money.create(5000),
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      identifier: '100000',
      password: 'secret123',
    })

    if (result.user.role !== 'customer') {
      throw new Error('Expected a customer authentication result.')
    }

    expect(result.user.role).toBe('customer')
    expect(result.user.accountId).toBe(account.id)
    expect(result.user.accountNumber).toBe('100000')
    expect(result.user.name).toBe('Maria Silva')
  })

  it('should authenticate the seeded manager with the same logical flow', async () => {
    const bootstrapAdminManagerUseCase = new BootstrapAdminManagerUseCase(
      inMemoryManagersRepository,
      fakePasswordHasher,
    )

    await bootstrapAdminManagerUseCase.execute()

    const result = await sut.execute({
      identifier: 'gerencia',
      password: 'minibankmanager',
    })

    if (result.user.role !== 'manager') {
      throw new Error('Expected a manager authentication result.')
    }

    expect(result.user.role).toBe('manager')
    expect(result.user.identifier).toBe('gerencia')
    expect(result.user.managerId).toBeDefined()
  })

  it('should reject invalid credentials without leaking details', async () => {
    await expect(
      sut.execute({
        identifier: 'unknown',
        password: 'secret123',
      }),
    ).rejects.toThrow('Invalid credentials.')

    const account = Account.create({
      name: 'Maria Silva',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: await fakePasswordHasher.hash('secret123'),
      accountNumber: '100000',
      balance: Money.create(5000),
    })

    await inMemoryAccountsRepository.create(account)

    await expect(
      sut.execute({
        identifier: '100000',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(AppError)

    await expect(
      sut.execute({
        identifier: '100000',
        password: 'wrong-password',
      }),
    ).rejects.toThrow('Invalid credentials.')
  })
})
