import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import {
  LoanRequest,
  LoanRequestProps,
} from '@/domain/bank/enterprise/entities/request-loan'

export function makeLoanRequest(override: Partial<LoanRequestProps> = {}) {
  const loanRequest = LoanRequest.create({
    accountId: new UniqueEntityID(),
    amount: 10000,
    reason: 'Capital de giro',
    ...override,
  })

  return loanRequest
}
