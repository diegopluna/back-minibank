import { UseCaseError } from '@/core/errors/use-case-error.js'

export class LoanRequestNotFoundError extends Error implements UseCaseError {
  constructor() {
    super('Loan request not found')
  }
}
