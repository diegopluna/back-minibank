import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import {
  LoanRequest,
  LoanRequestProps,
} from '@/domain/bank/enterprise/entities/loan-request.js'

export function makeLoanRequest(override: Partial<LoanRequestProps> = {}) {
  const loanRequest = LoanRequest.create({
    accountId: new UniqueEntityID(),
    amount: 10000,
    reason: 'Capital de giro',
    ...override,
  })

  return loanRequest
}
