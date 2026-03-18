import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import { AppError } from '@/core/errors/app-error.js'
import { Loan } from '../../enterprise/entities/loan.js'
import type { LoansRepository } from '../repositories/loans-repository.js'

interface RequestLoanUseCaseRequest {
  user: AuthenticatedUser
  amountInCents: number
  reason: string
}

interface RequestLoanUseCaseResponse {
  loan: Loan
}

export class RequestLoanUseCase {
  constructor(private loansRepository: LoansRepository) {}

  async execute({
    user,
    amountInCents,
    reason,
  }: RequestLoanUseCaseRequest): Promise<RequestLoanUseCaseResponse> {
    ensureUserRole(user, 'customer')

    const pendingLoan = await this.loansRepository.findPendingByAccountId(
      user.accountId,
    )

    if (pendingLoan) {
      throw new AppError(
        'loans.pending.already-exists',
        'Account already has a pending loan.',
      )
    }

    const loan = Loan.create({
      accountId: user.accountId,
      amount: Money.create(amountInCents),
      reason,
    })

    await this.loansRepository.create(loan)

    return { loan }
  }
}
