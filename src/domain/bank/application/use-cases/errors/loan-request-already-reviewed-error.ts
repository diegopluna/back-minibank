import { UseCaseError } from '@/core/errors/use-case-error.js'

export class LoanRequestAlreadyReviewedError
  extends Error
  implements UseCaseError
{
  constructor() {
    super('Loan request has already been reviewed')
  }
}
