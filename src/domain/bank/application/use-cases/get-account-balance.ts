import { Either, left, right } from '@/core/either.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'

interface GetAccountBalanceUseCaseRequest {
  accountNumber: number
}

type GetAccountBalanceUseCaseResponse = Either<
  AccountNotFoundError,
  {
    accountNumber: number
    balance: number
  }
>

export class GetAccountBalanceUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({
    accountNumber,
  }: GetAccountBalanceUseCaseRequest): Promise<GetAccountBalanceUseCaseResponse> {
    const account =
      await this.accountsRepository.findByAccountNumber(accountNumber)

    if (!account) {
      return left(new AccountNotFoundError())
    }

    return right({
      accountNumber: account.accountNumber,
      balance: account.balance,
    })
  }
}
