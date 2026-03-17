import { AppError } from '@/core/errors/app-error.js'
import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryStatementEntriesRepository } from '@test/repositories/in-memory-statement-entries-repository.js'
import { InMemoryTransfersRepository } from '@test/repositories/in-memory-transfers-repository.js'
import { TransferBetweenAccountsUseCase } from './transfer-between-accounts.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryStatementEntriesRepository: InMemoryStatementEntriesRepository
let inMemoryTransfersRepository: InMemoryTransfersRepository
let sut: TransferBetweenAccountsUseCase

describe('Transfer between accounts', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryStatementEntriesRepository =
      new InMemoryStatementEntriesRepository()
    inMemoryTransfersRepository = new InMemoryTransfersRepository()
    sut = new TransferBetweenAccountsUseCase(
      inMemoryAccountsRepository,
      inMemoryStatementEntriesRepository,
      inMemoryTransfersRepository,
    )
  })

  it('should transfer balance to another existing MiniBank account', async () => {
    const sourceAccount = Account.create({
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(10000),
    })

    const destinationAccount = Account.create({
      name: 'Joao Costa',
      cpf: Cpf.create('111.444.777-35'),
      email: Email.create('joao@example.com'),
      address: Address.create({
        street: 'Rua B',
        number: '456',
        neighborhood: 'Boa Vista',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000001',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100001',
      balance: Money.create(1500),
    })

    await inMemoryAccountsRepository.create(sourceAccount)
    await inMemoryAccountsRepository.create(destinationAccount)

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: sourceAccount.id,
      accountNumber: sourceAccount.accountNumber,
      name: sourceAccount.name,
    }

    const result = await sut.execute({
      user,
      destinationAccountNumber: destinationAccount.accountNumber,
      amountInCents: 2500,
    })

    expect(result.transfer.amount.cents).toBe(2500)
    expect(sourceAccount.balance.cents).toBe(7500)
    expect(destinationAccount.balance.cents).toBe(4000)
    expect(inMemoryTransfersRepository.items).toHaveLength(1)
    expect(inMemoryStatementEntriesRepository.items).toHaveLength(2)

    const sourceEntry = inMemoryStatementEntriesRepository.items.find(
      (item) => item.type === 'transfer-sent',
    )
    const destinationEntry = inMemoryStatementEntriesRepository.items.find(
      (item) => item.type === 'transfer-received',
    )

    expect(sourceEntry?.referenceId).toBe(result.transfer.id)
    expect(destinationEntry?.referenceId).toBe(result.transfer.id)
    expect(sourceEntry?.counterpart?.accountNumber).toBe('100001')
    expect(destinationEntry?.counterpart?.accountNumber).toBe('100000')
  })

  it('should reject zero or negative amounts', async () => {
    const sourceAccount = Account.create({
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(10000),
    })

    const destinationAccount = Account.create({
      name: 'Joao Costa',
      cpf: Cpf.create('111.444.777-35'),
      email: Email.create('joao@example.com'),
      address: Address.create({
        street: 'Rua B',
        number: '456',
        neighborhood: 'Boa Vista',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000001',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100001',
      balance: Money.create(1500),
    })

    await inMemoryAccountsRepository.create(sourceAccount)
    await inMemoryAccountsRepository.create(destinationAccount)

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: sourceAccount.id,
      accountNumber: sourceAccount.accountNumber,
      name: sourceAccount.name,
    }

    await expect(
      sut.execute({
        user,
        destinationAccountNumber: destinationAccount.accountNumber,
        amountInCents: 0,
      }),
    ).rejects.toThrow('Transfer amount must be greater than zero.')

    await expect(
      sut.execute({
        user,
        destinationAccountNumber: destinationAccount.accountNumber,
        amountInCents: -1,
      }),
    ).rejects.toThrow('Transfer amount must be greater than zero.')
  })

  it('should reject transfers above the current balance', async () => {
    const sourceAccount = Account.create({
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(1000),
    })

    const destinationAccount = Account.create({
      name: 'Joao Costa',
      cpf: Cpf.create('111.444.777-35'),
      email: Email.create('joao@example.com'),
      address: Address.create({
        street: 'Rua B',
        number: '456',
        neighborhood: 'Boa Vista',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000001',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100001',
      balance: Money.create(1500),
    })

    await inMemoryAccountsRepository.create(sourceAccount)
    await inMemoryAccountsRepository.create(destinationAccount)

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: sourceAccount.id,
      accountNumber: sourceAccount.accountNumber,
      name: sourceAccount.name,
    }

    await expect(
      sut.execute({
        user,
        destinationAccountNumber: destinationAccount.accountNumber,
        amountInCents: 1001,
      }),
    ).rejects.toThrow('Insufficient funds.')
  })

  it('should reject transfers to the same account', async () => {
    const sourceAccount = Account.create({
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(10000),
    })

    await inMemoryAccountsRepository.create(sourceAccount)

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: sourceAccount.id,
      accountNumber: sourceAccount.accountNumber,
      name: sourceAccount.name,
    }

    await expect(
      sut.execute({
        user,
        destinationAccountNumber: sourceAccount.accountNumber,
        amountInCents: 1000,
      }),
    ).rejects.toThrow('Cannot transfer to the same account.')
  })

  it('should reject transfers to a missing destination account', async () => {
    const sourceAccount = Account.create({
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(10000),
    })

    await inMemoryAccountsRepository.create(sourceAccount)

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: sourceAccount.id,
      accountNumber: sourceAccount.accountNumber,
      name: sourceAccount.name,
    }

    await expect(
      sut.execute({
        user,
        destinationAccountNumber: '999999',
        amountInCents: 1000,
      }),
    ).rejects.toThrow('Destination account not found.')
  })

  it('should reject access from a different role', async () => {
    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    await expect(
      sut.execute({
        user: manager,
        destinationAccountNumber: '100001',
        amountInCents: 1000,
      }),
    ).rejects.toThrow(AppError)

    await expect(
      sut.execute({
        user: manager,
        destinationAccountNumber: '100001',
        amountInCents: 1000,
      }),
    ).rejects.toThrow('User is not allowed to perform this action.')
  })
})
