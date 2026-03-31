import { UseCaseError } from '@/core/errors/use-case-error.js'

export class InvalidLoanReasonError extends Error implements UseCaseError {
  constructor() {
    super('Loan reason must not be empty')
  }
}
