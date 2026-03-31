import {
  LoanRequest,
  LoanStatus,
} from '../../enterprise/entities/loan-request.js'

export interface FindManyLoanRequestsParams {
  status?: LoanStatus
}

export interface LoanRequestsRepository {
  create(loanRequest: LoanRequest): Promise<void>
  save(loanRequest: LoanRequest): Promise<void>
  findById(id: string): Promise<LoanRequest | null>
  findMany(params?: FindManyLoanRequestsParams): Promise<LoanRequest[]>
}
