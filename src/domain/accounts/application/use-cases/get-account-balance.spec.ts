import { AppError } from '@/core/errors/app-error.js'
import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { GetAccountBalanceUseCase } from './get-account-balance.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let sut: GetAccountBalanceUseCase

describe('Get account balance', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    sut = new GetAccountBalanceUseCase(inMemoryAccountsRepository)
  })

  it('should allow an authenticated customer to read the balance of their own account', async () => {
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

    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: account.id,
      accountNumber: account.accountNumber,
      name: account.name,
    }

    const result = await sut.execute({ user })

    expect(result.balance.cents).toBe(5000)
    expect(result.accountNumber).toBe('100000')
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
