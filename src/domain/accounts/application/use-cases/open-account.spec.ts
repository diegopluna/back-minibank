import { FakePasswordHasher } from '@test/cryptography/fake-password-hasher.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryStatementEntriesRepository } from '@test/repositories/in-memory-statement-entries-repository.js'
import { FakeAccountNumberGenerator } from '@test/services/fake-account-number-generator.js'
import { AppError } from '@/core/errors/app-error.js'
import { AccountNumberGenerator } from '../services/account-number-generator.js'
import { OpenAccountUseCase } from './open-account.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryStatementEntriesRepository: InMemoryStatementEntriesRepository
let fakePasswordHasher: FakePasswordHasher
let fakeAccountNumberGenerator: FakeAccountNumberGenerator
let sut: OpenAccountUseCase

class RepeatedAccountNumberGenerator extends AccountNumberGenerator {
  next(): Promise<string> {
    return Promise.resolve('100000')
  }
}

describe('Open account', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryStatementEntriesRepository =
      new InMemoryStatementEntriesRepository()
    fakePasswordHasher = new FakePasswordHasher()
    fakeAccountNumberGenerator = new FakeAccountNumberGenerator()

    sut = new OpenAccountUseCase(
      inMemoryAccountsRepository,
      inMemoryStatementEntriesRepository,
      fakePasswordHasher,
      fakeAccountNumberGenerator,
    )
  })

  it('should open an account with hashed password and opening bonus', async () => {
    const result = await sut.execute({
      name: 'Maria Silva',
      cpf: '529.982.247-25',
      email: 'maria@example.com',
      password: 'secret123',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      },
    })

    expect(result.account.accountNumber).toEqual('100000')
    expect(result.account.balance.cents).toEqual(5000)
    expect(result.account.hashedPassword).toEqual('hashed:secret123')
    expect(result.account.hashedPassword).not.toEqual('secret123')
    expect(inMemoryAccountsRepository.items).toHaveLength(1)
    expect(inMemoryStatementEntriesRepository.items).toHaveLength(1)

    const openingBonusEntry = inMemoryStatementEntriesRepository.items[0]

    expect(openingBonusEntry).toBeDefined()
    expect(openingBonusEntry!.type).toEqual('opening-bonus')
    expect(openingBonusEntry!.amount.cents).toEqual(5000)
  })

  it('should generate sequential account numbers starting at 100000', async () => {
    const firstResult = await sut.execute({
      name: 'Maria Silva',
      cpf: '529.982.247-25',
      email: 'maria@example.com',
      password: 'secret123',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      },
    })

    const secondResult = await sut.execute({
      name: 'Joana Costa',
      cpf: '111.444.777-35',
      email: 'joana@example.com',
      password: 'secret123',
      address: {
        street: 'Rua B',
        number: '456',
        neighborhood: 'Boa Vista',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000001',
      },
    })

    expect(firstResult.account.accountNumber).toEqual('100000')
    expect(secondResult.account.accountNumber).toEqual('100001')
  })

  it('should reject duplicate cpf', async () => {
    await sut.execute({
      name: 'Maria Silva',
      cpf: '529.982.247-25',
      email: 'maria@example.com',
      password: 'secret123',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      },
    })

    await expect(
      sut.execute({
        name: 'Joana Costa',
        cpf: '52998224725',
        email: 'joana@example.com',
        password: 'secret123',
        address: {
          street: 'Rua B',
          number: '456',
          neighborhood: 'Boa Vista',
          city: 'Recife',
          state: 'PE',
          zipCode: '50000001',
        },
      }),
    ).rejects.toThrow(AppError)

    await expect(
      sut.execute({
        name: 'Joana Costa',
        cpf: '52998224725',
        email: 'joana@example.com',
        password: 'secret123',
        address: {
          street: 'Rua B',
          number: '456',
          neighborhood: 'Boa Vista',
          city: 'Recife',
          state: 'PE',
          zipCode: '50000001',
        },
      }),
    ).rejects.toThrow('CPF is already in use.')
  })

  it('should reject duplicate email', async () => {
    await sut.execute({
      name: 'Maria Silva',
      cpf: '529.982.247-25',
      email: 'maria@example.com',
      password: 'secret123',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      },
    })

    await expect(
      sut.execute({
        name: 'Joana Costa',
        cpf: '111.444.777-35',
        email: 'MARIA@example.com',
        password: 'secret123',
        address: {
          street: 'Rua B',
          number: '456',
          neighborhood: 'Boa Vista',
          city: 'Recife',
          state: 'PE',
          zipCode: '50000001',
        },
      }),
    ).rejects.toThrow('Email is already in use.')
  })

  it('should reject duplicate account number', async () => {
    await sut.execute({
      name: 'Maria Silva',
      cpf: '529.982.247-25',
      email: 'maria@example.com',
      password: 'secret123',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      },
    })

    const sutWithRepeatedAccountNumber = new OpenAccountUseCase(
      inMemoryAccountsRepository,
      inMemoryStatementEntriesRepository,
      fakePasswordHasher,
      new RepeatedAccountNumberGenerator(),
    )

    await expect(
      sutWithRepeatedAccountNumber.execute({
        name: 'Joana Costa',
        cpf: '111.444.777-35',
        email: 'joana@example.com',
        password: 'secret123',
        address: {
          street: 'Rua B',
          number: '456',
          neighborhood: 'Boa Vista',
          city: 'Recife',
          state: 'PE',
          zipCode: '50000001',
        },
      }),
    ).rejects.toThrow('Account number is already in use.')
  })
})
