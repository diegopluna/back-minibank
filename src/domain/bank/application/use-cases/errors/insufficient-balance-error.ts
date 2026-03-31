import { UseCaseError } from '@/core/errors/use-case-error.js'

export class InsufficientBalanceError extends Error implements UseCaseError {
  constructor() {
    super('Insufficient balance')
  }
}
