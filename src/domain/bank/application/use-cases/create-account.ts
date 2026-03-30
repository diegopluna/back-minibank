import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Account } from '../../enterprise/entities/account'
import { AccountsRepository } from '../repositories/accounts-repository'
import { Either, right } from '@/core/either'

interface CreateAccountUseCaseRequest {
  customerId: UniqueEntityID
  initialBalance: number
}

type CreateAccountUseCaseResponse = Either<null, Account>

export class CreateAccountUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({
    customerId,
    initialBalance,
  }: CreateAccountUseCaseRequest): Promise<CreateAccountUseCaseResponse> {
    const account = Account.create({ balance: initialBalance, customerId })

    await this.accountsRepository.create(account)
    return right(account)
  }
}
