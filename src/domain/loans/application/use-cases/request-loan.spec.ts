import { AppError } from '@/core/errors/app-error.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryLoansRepository } from '@test/repositories/in-memory-loans-repository.js'
import { RequestLoanUseCase } from './request-loan.js'

let inMemoryLoansRepository: InMemoryLoansRepository
let sut: RequestLoanUseCase

describe('Request loan', () => {
  beforeEach(() => {
    inMemoryLoansRepository = new InMemoryLoansRepository()
    sut = new RequestLoanUseCase(inMemoryLoansRepository)
  })

  it('should allow an authenticated customer to request a loan with valid amount and reason', async () => {
    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    const result = await sut.execute({
      user,
      amountInCents: 100000,
      reason: 'Capital de giro',
    })

    expect(result.loan.accountId).toBe('account-1')
    expect(result.loan.amount.cents).toBe(100000)
    expect(result.loan.status).toBe('pending')
    expect(result.loan.history).toHaveLength(1)
    expect(result.loan.history[0]?.type).toBe('requested')
    expect(inMemoryLoansRepository.items).toHaveLength(1)
  })

  it('should reject non-positive amounts', async () => {
    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    await expect(
      sut.execute({
        user,
        amountInCents: 0,
        reason: 'Capital de giro',
      }),
    ).rejects.toThrow('Loan amount must be greater than zero.')
  })

  it('should reject a second pending loan for the same account', async () => {
    const user: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    await sut.execute({
      user,
      amountInCents: 100000,
      reason: 'Capital de giro',
    })

    await expect(
      sut.execute({
        user,
        amountInCents: 50000,
        reason: 'Compra de equipamentos',
      }),
    ).rejects.toThrow('Account already has a pending loan.')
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
        amountInCents: 100000,
        reason: 'Capital de giro',
      }),
    ).rejects.toThrow(AppError)

    await expect(
      sut.execute({
        user: manager,
        amountInCents: 100000,
        reason: 'Capital de giro',
      }),
    ).rejects.toThrow('User is not allowed to perform this action.')
  })
})
