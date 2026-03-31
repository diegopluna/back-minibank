import { UseCaseError } from '@/core/errors/use-case-error.js'

export class InvalidLoanAmountError extends Error implements UseCaseError {
  constructor() {
    super('Loan amount must be greater than zero')
  }
}
