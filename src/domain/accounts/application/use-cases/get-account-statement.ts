import { AppError } from '@/core/errors/app-error.js'
import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import type { StatementEntry } from '../../enterprise/entities/statement-entry.js'
import type { AccountsRepository } from '../repositories/accounts-repository.js'
import type { StatementEntriesRepository } from '../repositories/statement-entries-repository.js'

interface GetAccountStatementUseCaseRequest {
  user: AuthenticatedUser
}

interface GetAccountStatementUseCaseResponse {
  statement: StatementEntry[]
}

export class GetAccountStatementUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private statementEntriesRepository: StatementEntriesRepository,
  ) {}

  async execute({
    user,
  }: GetAccountStatementUseCaseRequest): Promise<GetAccountStatementUseCaseResponse> {
    ensureUserRole(user, 'customer')

    const account = await this.accountsRepository.findById(user.accountId)

    if (!account) {
      throw new AppError('accounts.not-found', 'Account not found.')
    }

    const statement = await this.statementEntriesRepository.findManyByAccountId(
      account.id,
    )

    return {
      statement: statement.toSorted(
        (left, right) => right.createdAt.getTime() - left.createdAt.getTime(),
      ),
    }
  }
}
