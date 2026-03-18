import { AppError } from '@/core/errors/app-error.js'
import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import type { LoansRepository } from '../repositories/loans-repository.js'

interface RejectLoanUseCaseRequest {
  user: AuthenticatedUser
  loanId: string
  reason: string
}

interface RejectLoanUseCaseResponse {
  loan: Awaited<ReturnType<LoansRepository['findById']>> extends infer T
    ? Exclude<T, null>
    : never
}

export class RejectLoanUseCase {
  constructor(private loansRepository: LoansRepository) {}

  async execute({
    user,
    loanId,
    reason,
  }: RejectLoanUseCaseRequest): Promise<RejectLoanUseCaseResponse> {
    ensureUserRole(user, 'manager')

    const loan = await this.loansRepository.findById(loanId)

    if (!loan) {
      throw new AppError('loans.not-found', 'Loan not found.')
    }

    loan.reject(
      {
        id: user.managerId,
        identifier: user.identifier,
      },
      reason,
    )

    await this.loansRepository.save(loan)

    return { loan }
  }
}
