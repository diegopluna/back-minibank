import { Either, left, right } from '@/core/either.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'
import { Account } from '../../enterprise/entities/account.js'
import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'

interface GetAccountBalanceUseCaseRequest {
  accountNumber: number
  customerId?: string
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
    customerId,
  }: GetAccountBalanceUseCaseRequest): Promise<GetAccountBalanceUseCaseResponse> {
    let account =
      await this.accountsRepository.findByAccountNumber(accountNumber)

    if (!account) {
      if (!customerId) {
        return left(new AccountNotFoundError())
      }

      account = Account.create({
        accountNumber,
        balance: 5000,
        customerId: new UniqueEntityID(customerId),
      })

      await this.accountsRepository.create(account)
    }

    return right({
      accountNumber: account.accountNumber,
      balance: account.balance,
    })
  }
}
