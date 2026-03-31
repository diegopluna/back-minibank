import { Either, left, right } from '@/core/either'
import { AccountsRepository } from '../repositories/accounts-repository'
import { LoanRequestsRepository } from '../repositories/loan-requests-repository'
import { LoanRequest } from '../../enterprise/entities/loan-request'
import { AccountNotFoundError } from './errors/account-not-found-error'
import { InvalidLoanAmountError } from './errors/invalid-loan-amount-error'
import { InvalidLoanReasonError } from './errors/invalid-loan-reason-error'

interface RequestLoanUseCaseRequest {
  accountNumber: number
  amount: number
  reason: string
}

type RequestLoanUseCaseResponse = Either<
  AccountNotFoundError | InvalidLoanAmountError | InvalidLoanReasonError,
  { loanRequest: LoanRequest }
>

export class RequestLoanUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private loanRequestsRepository: LoanRequestsRepository,
  ) {}

  async execute({
    accountNumber,
    amount,
    reason,
  }: RequestLoanUseCaseRequest): Promise<RequestLoanUseCaseResponse> {
    if (amount <= 0) {
      return left(new InvalidLoanAmountError())
    }

    const normalizedReason = reason.trim()

    if (!normalizedReason) {
      return left(new InvalidLoanReasonError())
    }

    const account =
      await this.accountsRepository.findByAccountNumber(accountNumber)

    if (!account) {
      return left(new AccountNotFoundError())
    }

    const loanRequest = LoanRequest.create({
      accountId: account.id,
      amount,
      reason: normalizedReason,
    })

    await this.loanRequestsRepository.create(loanRequest)

    return right({
      loanRequest,
    })
  }
}
