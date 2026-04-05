import { Account } from '../../enterprise/entities/account.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { Either, right } from '@/core/either.js'
import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'

interface OpenAccountUseCaseRequest {
  customerId: UniqueEntityID
}

type OpenBankAccountUseCaseResponse = Either<never, { account: Account }>

export class OpenBankAccountUseCase {
  constructor(private accountsRepository: AccountsRepository) {}

  async execute({
    customerId,
  }: OpenAccountUseCaseRequest): Promise<OpenBankAccountUseCaseResponse> {
    const account = Account.create({
      accountNumber: await this.accountsRepository.getNextAccountNumber(),
      balance: 5000,
      customerId,
    })

    await this.accountsRepository.create(account)

    return right({ account })
  }
}

export { OpenBankAccountUseCase as OpenAccountUseCase }
