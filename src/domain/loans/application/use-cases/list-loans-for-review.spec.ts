import { AppError } from '@/core/errors/app-error.js'
import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryLoansRepository } from '@test/repositories/in-memory-loans-repository.js'
import { Loan } from '../../enterprise/entities/loan.js'
import { ListLoansForReviewUseCase } from './list-loans-for-review.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryLoansRepository: InMemoryLoansRepository
let sut: ListLoansForReviewUseCase

describe('List loans for review', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryLoansRepository = new InMemoryLoansRepository()
    sut = new ListLoansForReviewUseCase(
      inMemoryLoansRepository,
      inMemoryAccountsRepository,
    )
  })

  it('should allow an authenticated manager to list loans with applicant data', async () => {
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
    await inMemoryLoansRepository.create(
      Loan.create({
        accountId: account.id,
        amount: Money.create(100000),
        reason: 'Capital de giro',
      }),
    )

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    const result = await sut.execute({ user: manager })

    expect(result.loans).toHaveLength(1)
    expect(result.loans[0]?.status).toBe('pending')
    expect(result.loans[0]?.applicant.accountNumber).toBe('100000')
    expect(result.loans[0]?.applicant.name).toBe('Maria Silva')
  })

  it('should reject access from a different role', async () => {
    const customer: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    await expect(sut.execute({ user: customer })).rejects.toThrow(AppError)
    await expect(sut.execute({ user: customer })).rejects.toThrow(
      'User is not allowed to perform this action.',
    )
  })
})
