import { Either, left, right } from '@/core/either.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { CustomersRepository } from '../repositories/customers-repository.js'
import { LoanRequestsRepository } from '../repositories/loan-requests-repository.js'
import { LoanStatus } from '../../enterprise/entities/loan-request.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'
import { CustomerNotFoundError } from './errors/customer-not-found-error.js'

interface ListLoanRequestsUseCaseRequest {
  status?: LoanStatus
}

export interface LoanRequestView {
  loanRequestId: string
  accountNumber: number
  customerName: string
  amount: number
  reason: string
  status: LoanStatus
  requestedAt: Date
  reviewedAt?: Date
}

type ListLoanRequestsUseCaseResponse = Either<
  AccountNotFoundError | CustomerNotFoundError,
  { loans: LoanRequestView[] }
>

export class ListLoanRequestsUseCase {
  constructor(
    private loanRequestsRepository: LoanRequestsRepository,
    private accountsRepository: AccountsRepository,
    private customersRepository: CustomersRepository,
  ) {}

  async execute({
    status,
  }: ListLoanRequestsUseCaseRequest): Promise<ListLoanRequestsUseCaseResponse> {
    const loanRequests = await this.loanRequestsRepository.findMany({ status })

    const loans: LoanRequestView[] = []

    for (const loanRequest of loanRequests) {
      const account = await this.accountsRepository.findById(
        loanRequest.accountId.toString(),
      )

      if (!account) {
        return left(new AccountNotFoundError())
      }

      const customer = await this.customersRepository.findById(
        account.customerId.toString(),
      )

      if (!customer) {
        return left(new CustomerNotFoundError())
      }

      loans.push({
        loanRequestId: loanRequest.id.toString(),
        accountNumber: account.accountNumber,
        customerName: customer.name,
        amount: loanRequest.amount,
        reason: loanRequest.reason,
        status: loanRequest.status,
        requestedAt: loanRequest.requestedAt,
        reviewedAt: loanRequest.reviewedAt,
      })
    }

    loans.sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime())

    return right({
      loans,
    })
  }
}
