import { Either, left, right } from '@/core/either.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { TransfersRepository } from '../repositories/transfers-repository.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'

interface ListAccountTransfersUseCaseRequest {
  accountNumber: number
}

export interface TransferView {
  transferId: string
  direction: 'SENT' | 'RECEIVED'
  otherAccountNumber: number
  amount: number
  occurredAt: Date
}

type ListAccountTransfersUseCaseResponse = Either<
  AccountNotFoundError,
  {
    transfers: TransferView[]
  }
>

export class ListAccountTransfersUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private transfersRepository: TransfersRepository,
  ) {}

  async execute({
    accountNumber,
  }: ListAccountTransfersUseCaseRequest): Promise<ListAccountTransfersUseCaseResponse> {
    const account =
      await this.accountsRepository.findByAccountNumber(accountNumber)

    if (!account) {
      return left(new AccountNotFoundError())
    }

    const transfers = await this.transfersRepository.findManyByAccountId(
      account.id.toString(),
    )

    const mappedTransfers: TransferView[] = await Promise.all(
      transfers.map(async (transfer): Promise<TransferView> => {
        const isSent =
          transfer.fromAccountId.toString() === account.id.toString()

        const otherAccountId = isSent
          ? transfer.toAccountId.toString()
          : transfer.fromAccountId.toString()

        const otherAccount =
          await this.accountsRepository.findById(otherAccountId)

        if (!otherAccount) {
          throw new AccountNotFoundError()
        }

        return {
          transferId: transfer.id.toString(),
          direction: isSent ? 'SENT' : 'RECEIVED',
          otherAccountNumber: otherAccount.accountNumber,
          amount: transfer.amount,
          occurredAt: transfer.createdAt,
        }
      }),
    )

    mappedTransfers.sort(
      (a, b) => b.occurredAt.getTime() - a.occurredAt.getTime(),
    )

    return right({
      transfers: mappedTransfers,
    })
  }
}
