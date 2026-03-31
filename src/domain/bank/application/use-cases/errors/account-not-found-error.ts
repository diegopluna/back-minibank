import { UseCaseError } from '@/core/errors/use-case-error.js'

export class AccountNotFoundError extends Error implements UseCaseError {
  constructor() {
    super('Account not found')
  }
}
