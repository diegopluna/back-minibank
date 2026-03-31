import { UseCaseError } from '@/core/errors/use-case-error.js'

export class CannotTransferToSameAccountError
  extends Error
  implements UseCaseError
{
  constructor() {
    super('Cannot transfer to the same account')
  }
}
