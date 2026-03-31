import { UseCaseError } from '@/core/errors/use-case-error'

export class InvalidTransferAmountError extends Error implements UseCaseError {
  constructor() {
    super('Transfer amount must be greater than zero')
  }
}
