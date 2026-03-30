import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Account } from '../../enterprise/entities/account'
import { AccountsRepository } from '../repositories/accounts-repository'

interface CreateAccountUseCaseRequest {
  customerId: UniqueEntityID
  initialBalance: number
}

export class CreateAccountUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({ customerId, initialBalance }: CreateAccountUseCaseRequest) {
    const account = Account.create({ balance: initialBalance, customerId })

    await this.accountsRepository.create(account)
    return { account }
  }
}
