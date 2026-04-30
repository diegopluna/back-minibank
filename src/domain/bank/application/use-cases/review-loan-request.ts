import { Either, left, right } from '@/core/either.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { LoanRequestsRepository } from '../repositories/loan-requests-repository.js'
import { LoanRequest } from '../../enterprise/entities/loan-request.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'
import { LoanRequestAlreadyReviewedError } from './errors/loan-request-already-reviewed-error.js'
import { LoanRequestNotFoundError } from './errors/loan-request-not-found-error.js'
import { TransactionManager } from '../gateways/transaction-manager.js'

interface ReviewLoanRequestUseCaseRequest {
  loanRequestId: string
  decision: 'APPROVE' | 'REJECT'
}

type ReviewLoanRequestUseCaseResponse = Either<
  | LoanRequestNotFoundError
  | LoanRequestAlreadyReviewedError
  | AccountNotFoundError,
  {
    loanRequest: LoanRequest
    newBalance?: number
  }
>

export class ReviewLoanRequestUseCase {
  constructor(
    private loanRequestsRepository: LoanRequestsRepository,
    private accountsRepository: AccountsRepository,
    private transactionManager: TransactionManager,
  ) {}

  async execute({
    loanRequestId,
    decision,
  }: ReviewLoanRequestUseCaseRequest): Promise<ReviewLoanRequestUseCaseResponse> {
    const loanRequest =
      await this.loanRequestsRepository.findById(loanRequestId)

    if (!loanRequest) {
      return left(new LoanRequestNotFoundError())
    }

    if (decision === 'APPROVE') {
      const account = await this.accountsRepository.findById(
        loanRequest.accountId.toString(),
      )

      if (!account) {
        return left(new AccountNotFoundError())
      }

      try {
        loanRequest.approve()
      } catch {
        return left(new LoanRequestAlreadyReviewedError())
      }

      account.credit(loanRequest.amount)

      return this.transactionManager.runInTransaction(async () => {
        await this.loanRequestsRepository.save(loanRequest)
        await this.accountsRepository.save(account)

        return right({
          loanRequest,
          newBalance: account.balance,
        })
      })
    }

    try {
      loanRequest.reject()
    } catch {
      return left(new LoanRequestAlreadyReviewedError())
    }

    await this.loanRequestsRepository.save(loanRequest)

    return right({
      loanRequest,
    })
  }
}
