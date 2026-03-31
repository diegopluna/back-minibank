import { UseCaseError } from '@/core/errors/use-case-error'

export class LoanRequestNotFoundError extends Error implements UseCaseError {
  constructor() {
    super('Loan request not found')
  }
}
