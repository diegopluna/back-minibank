import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import { AppError } from '@/core/errors/app-error.js'
import type { AccountsRepository } from '@/domain/accounts/application/repositories/accounts-repository.js'
import type { LoansRepository } from '../repositories/loans-repository.js'

interface ListLoansForReviewUseCaseRequest {
  user: AuthenticatedUser
}

interface ListLoansForReviewUseCaseResponse {
  loans: Array<{
    id: string
    status: 'pending' | 'approved' | 'rejected'
    amountInCents: number
    applicant: {
      accountId: string
      accountNumber: string
      name: string
    }
  }>
}

export class ListLoansForReviewUseCase {
  constructor(
    private loansRepository: LoansRepository,
    private accountsRepository: AccountsRepository,
  ) {}

  async execute({
    user,
  }: ListLoansForReviewUseCaseRequest): Promise<ListLoansForReviewUseCaseResponse> {
    ensureUserRole(user, 'manager')

    const loans = await this.loansRepository.findMany()

    return {
      loans: await Promise.all(
        loans.map(async (loan) => {
          const account = await this.accountsRepository.findById(loan.accountId)

          if (!account) {
            throw new AppError('accounts.not-found', 'Account not found.')
          }

          return {
            id: loan.id,
            status: loan.status,
            amountInCents: loan.amount.cents,
            applicant: {
              accountId: account.id,
              accountNumber: account.accountNumber,
              name: account.name,
            },
          }
        }),
      ),
    }
  }
}
