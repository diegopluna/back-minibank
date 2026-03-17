import { AppError } from '@/core/errors/app-error.js'
import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { StatementEntry } from '@/domain/accounts/enterprise/entities/statement-entry.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryStatementEntriesRepository } from '@test/repositories/in-memory-statement-entries-repository.js'
import { GetAccountStatementUseCase } from './get-account-statement.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryStatementEntriesRepository: InMemoryStatementEntriesRepository
let sut: GetAccountStatementUseCase

describe('Get account statement', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryStatementEntriesRepository =
      new InMemoryStatementEntriesRepository()
    sut = new GetAccountStatementUseCase(
      inMemoryAccountsRepository,
      inMemoryStatementEntriesRepository,
    )
  })

  it('should return the authenticated customer statement in descending chronological order', async () => {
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
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(5000),
    })

    await inMemoryAccountsRepository.create(account)

    await inMemoryStatementEntriesRepository.create(
      StatementEntry.create({
        accountId: account.id,
        type: 'opening-bonus',
        amount: Money.create(5000),
        createdAt: new Date('2026-03-17T10:00:00.000Z'),
      }),
    )

    await inMemoryStatementEntriesRepository.create(
      StatementEntry.create({
        accountId: account.id,
        type: 'transfer-received',
        amount: Money.create(2500),
        referenceId: 'transfer-1',
        counterpart: {
          accountId: 'account-2',
          accountNumber: '100001',
          name: 'Joao Costa',
        },
        createdAt: new Date('2026-03-17T12:00:00.000Z'),
      }),
    )

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: account.id,
      accountNumber: account.accountNumber,
      name: account.name,
    }

    const result = await sut.execute({ user })

    expect(result.statement).toHaveLength(2)
    expect(result.statement[0]?.type).toBe('transfer-received')
    expect(result.statement[0]?.referenceId).toBe('transfer-1')
    expect(result.statement[0]?.counterpart?.accountNumber).toBe('100001')
    expect(result.statement[0]?.counterpart?.name).toBe('Joao Costa')
    expect(result.statement[1]?.type).toBe('opening-bonus')
    expect(result.statement[1]?.amount.cents).toBe(5000)
  })

  it('should reject access from a different role', async () => {
    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    await expect(sut.execute({ user: manager })).rejects.toThrow(AppError)
    await expect(sut.execute({ user: manager })).rejects.toThrow(
      'User is not allowed to perform this action.',
    )
  })

  it('should reject access when the authenticated account does not exist', async () => {
    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: 'missing-account',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    await expect(sut.execute({ user })).rejects.toThrow(AppError)
    await expect(sut.execute({ user })).rejects.toThrow('Account not found.')
  })
})
