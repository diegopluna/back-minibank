import { UseCaseError } from '@/core/errors/use-case-error'

export class CannotTransferToSameAccountError
  extends Error
  implements UseCaseError
{
  constructor() {
    super('Cannot transfer to the same account')
  }
}
