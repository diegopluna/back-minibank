import { UseCaseError } from '@/core/errors/use-case-error'
import { Email } from '@/domain/bank/enterprise/entities/value-objects/email'

export class EmailAlreadyInUse extends Error implements UseCaseError {
  constructor(email: Email) {
    super(`Email "${email.toString()}" is already in use`)
  }
}
