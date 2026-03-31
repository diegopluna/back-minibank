import { Either, left, right } from '@/core/either'
import { AccountsRepository } from '../repositories/accounts-repository'
import { TransfersRepository } from '../repositories/transfers-repository'
import { Transfer } from '../../enterprise/entities/transfer'
import { InvalidTransferAmountError } from './errors/invalid-transfer-amount-error'
import { CannotTransferToSameAccountError } from './errors/cannot-transfer-to-same-account-error'
import { AccountNotFoundError } from './errors/account-not-found-error'
import { InsufficientBalanceError } from './errors/insufficient-balance-error'

interface TransferBetweenAccountsRequest {
  fromAccountNumber: number
  toAccountNumber: number
  amount: number
}

type TransferBetweenAccountsResponse = Either<
  | InvalidTransferAmountError
  | CannotTransferToSameAccountError
  | AccountNotFoundError
  | InsufficientBalanceError,
  {
    transfer: Transfer
    fromBalance: number
    toBalance: number
  }
>

export class TransferBetweenAccountsUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private transfersRepository: TransfersRepository,
  ) {}

  async execute({
    fromAccountNumber,
    toAccountNumber,
    amount,
  }: TransferBetweenAccountsRequest): Promise<TransferBetweenAccountsResponse> {
    if (amount <= 0) return left(new InvalidTransferAmountError())
    if (fromAccountNumber === toAccountNumber) {
      return left(new CannotTransferToSameAccountError())
    }

    const [from, to] = await Promise.all([
      this.accountsRepository.findByAccountNumber(fromAccountNumber),
      this.accountsRepository.findByAccountNumber(toAccountNumber),
    ])

    if (!from || !to) return left(new AccountNotFoundError())
    if (from.balance < amount) return left(new InsufficientBalanceError())

    from.debit(amount)
    to.credit(amount)

    const transfer = Transfer.create({
      fromAccountId: from.id,
      toAccountId: to.id,
      amount,
    })

    await this.accountsRepository.save(from)
    await this.accountsRepository.save(to)
    await this.transfersRepository.create(transfer)
    return right({
      transfer,
      fromBalance: from.balance,
      toBalance: to.balance,
    })
  }
}
