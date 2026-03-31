import {
  FindManyLoanRequestsParams,
  LoanRequestsRepository,
} from '@/domain/bank/application/repositories/loan-requests-repository'
import { LoanRequest } from '@/domain/bank/enterprise/entities/request-loan'

export class InMemoryLoanRequestsRepository implements LoanRequestsRepository {
  public items: LoanRequest[] = []

  async create(loanRequest: LoanRequest) {
    this.items.push(loanRequest)
  }

  async save(loanRequest: LoanRequest) {
    const index = this.items.findIndex(
      (item) => item.id.toString() === loanRequest.id.toString(),
    )

    this.items[index] = loanRequest
  }

  async findById(id: string) {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findMany(params?: FindManyLoanRequestsParams) {
    if (!params?.status) {
      return [...this.items]
    }

    return this.items.filter((item) => item.status === params.status)
  }
}
