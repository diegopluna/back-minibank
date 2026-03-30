import { Account } from '../entities/account'
import { AccountsRepository } from '../repositories/accounts-repository'

interface CreateAccountUseCaseRequest {
  customerId: string
  initialBalance: number
}

export class CreateAccountUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({ customerId, initialBalance }: CreateAccountUseCaseRequest) {
    const account = new Account({ balance: initialBalance, customerId })

    await this.accountsRepository.create(account)
    return account
  }
}
