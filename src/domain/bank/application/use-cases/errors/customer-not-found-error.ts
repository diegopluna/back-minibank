import { UseCaseError } from '@/core/errors/use-case-error.js'

export class CustomerNotFoundError extends Error implements UseCaseError {
  constructor() {
    super('Customer not found')
  }
}
