import { AppError } from '@/core/errors/app-error.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryLoansRepository } from '@test/repositories/in-memory-loans-repository.js'
import { Loan } from '../../enterprise/entities/loan.js'
import { RejectLoanUseCase } from './reject-loan.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'

let inMemoryLoansRepository: InMemoryLoansRepository
let sut: RejectLoanUseCase

describe('Reject loan', () => {
  beforeEach(() => {
    inMemoryLoansRepository = new InMemoryLoansRepository()
    sut = new RejectLoanUseCase(inMemoryLoansRepository)
  })

  it('should allow an authenticated manager to reject a pending loan with a reason', async () => {
    const loan = Loan.create({
      accountId: 'account-1',
      amount: Money.create(100000),
      reason: 'Capital de giro',
    })

    await inMemoryLoansRepository.create(loan)

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    const result = await sut.execute({
      user: manager,
      loanId: loan.id,
      reason: 'Renda insuficiente',
    })

    const rejectionEntry = result.loan.history[1]

    expect(result.loan.status).toBe('rejected')
    expect(result.loan.history).toHaveLength(2)
    expect(rejectionEntry).toBeDefined()
    expect(rejectionEntry?.type).toBe('rejected')
    expect(rejectionEntry?.description).toContain('Renda insuficiente')
    expect(rejectionEntry?.actor?.identifier).toBe('gerencia')
  })

  it('should require a rejection reason', async () => {
    const loan = Loan.create({
      accountId: 'account-1',
      amount: Money.create(100000),
      reason: 'Capital de giro',
    })

    await inMemoryLoansRepository.create(loan)

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    await expect(
      sut.execute({
        user: manager,
        loanId: loan.id,
        reason: '   ',
      }),
    ).rejects.toThrow('Rejection reason is required.')
  })

  it('should reject changing an already decided loan', async () => {
    const loan = Loan.create({
      accountId: 'account-1',
      amount: Money.create(100000),
      reason: 'Capital de giro',
      status: 'rejected',
      history: [
        {
          type: 'requested',
          description: 'Loan request created.',
          createdAt: new Date('2026-03-17T10:00:00.000Z'),
        },
        {
          type: 'rejected',
          description: 'Loan rejected: Renda insuficiente',
          createdAt: new Date('2026-03-17T11:00:00.000Z'),
          actor: {
            role: 'manager',
            id: 'manager-1',
            identifier: 'gerencia',
          },
        },
      ],
    })

    await inMemoryLoansRepository.create(loan)

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    await expect(
      sut.execute({
        user: manager,
        loanId: loan.id,
        reason: 'Novo motivo',
      }),
    ).rejects.toThrow('Loan decision cannot be changed.')
  })

  it('should reject access from a different role', async () => {
    const customer: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    await expect(
      sut.execute({
        user: customer,
        loanId: 'loan-1',
        reason: 'Renda insuficiente',
      }),
    ).rejects.toThrow(AppError)

    await expect(
      sut.execute({
        user: customer,
        loanId: 'loan-1',
        reason: 'Renda insuficiente',
      }),
    ).rejects.toThrow('User is not allowed to perform this action.')
  })
})
