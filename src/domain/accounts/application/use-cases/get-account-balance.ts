import { AppError } from '@/core/errors/app-error.js'
import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import type { AccountsRepository } from '../repositories/accounts-repository.js'
import type { Money } from '../../enterprise/entities/value-objects/money.js'

interface GetAccountBalanceUseCaseRequest {
  user: AuthenticatedUser
}

interface GetAccountBalanceUseCaseResponse {
  accountNumber: string
  balance: Money
}

export class GetAccountBalanceUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({
    user,
  }: GetAccountBalanceUseCaseRequest): Promise<GetAccountBalanceUseCaseResponse> {
    ensureUserRole(user, 'customer')

    const account = await this.accountsRepository.findById(user.accountId)

    if (!account) {
      throw new AppError('accounts.not-found', 'Account not found.')
    }

    return {
      accountNumber: account.accountNumber,
      balance: account.balance,
    }
  }
}
