import { UseCaseError } from '@/core/errors/use-case-error'

export class LoanRequestAlreadyReviewedError
  extends Error
  implements UseCaseError
{
  constructor() {
    super('Loan request has already been reviewed')
  }
}
