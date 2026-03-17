import { AppError } from '@/core/errors/app-error.js'
import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import { StatementEntry } from '../../enterprise/entities/statement-entry.js'
import { Transfer } from '../../enterprise/entities/transfer.js'
import { Money } from '../../enterprise/entities/value-objects/money.js'
import type { AccountsRepository } from '../repositories/accounts-repository.js'
import type { StatementEntriesRepository } from '../repositories/statement-entries-repository.js'
import type { TransfersRepository } from '../repositories/transfers-repository.js'

interface TransferBetweenAccountsUseCaseRequest {
  user: AuthenticatedUser
  destinationAccountNumber: string
  amountInCents: number
}

interface TransferBetweenAccountsUseCaseResponse {
  transfer: Transfer
}

export class TransferBetweenAccountsUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private statementEntriesRepository: StatementEntriesRepository,
    private transfersRepository: TransfersRepository,
  ) {}

  async execute({
    user,
    destinationAccountNumber,
    amountInCents,
  }: TransferBetweenAccountsUseCaseRequest): Promise<TransferBetweenAccountsUseCaseResponse> {
    ensureUserRole(user, 'customer')

    if (amountInCents <= 0) {
      throw new AppError(
        'accounts.transfer.amount.invalid',
        'Transfer amount must be greater than zero.',
      )
    }

    if (user.accountNumber === destinationAccountNumber) {
      throw new AppError(
        'accounts.transfer.same-account',
        'Cannot transfer to the same account.',
      )
    }

    const sourceAccount = await this.accountsRepository.findById(user.accountId)

    if (!sourceAccount) {
      throw new AppError('accounts.not-found', 'Account not found.')
    }

    const destinationAccount =
      await this.accountsRepository.findByAccountNumber(
        destinationAccountNumber,
      )

    if (!destinationAccount) {
      throw new AppError(
        'accounts.transfer.destination.not-found',
        'Destination account not found.',
      )
    }

    const amount = Money.create(amountInCents)

    sourceAccount.debit(amount)
    destinationAccount.credit(amount)

    await this.accountsRepository.save(sourceAccount)
    await this.accountsRepository.save(destinationAccount)

    const transfer = Transfer.create({
      sourceAccountId: sourceAccount.id,
      destinationAccountId: destinationAccount.id,
      amount,
    })

    await this.transfersRepository.create(transfer)

    await this.statementEntriesRepository.create(
      StatementEntry.create({
        accountId: sourceAccount.id,
        type: 'transfer-sent',
        amount,
        referenceId: transfer.id,
        counterpart: {
          accountId: destinationAccount.id,
          accountNumber: destinationAccount.accountNumber,
          name: destinationAccount.name,
        },
      }),
    )

    await this.statementEntriesRepository.create(
      StatementEntry.create({
        accountId: destinationAccount.id,
        type: 'transfer-received',
        amount,
        referenceId: transfer.id,
        counterpart: {
          accountId: sourceAccount.id,
          accountNumber: sourceAccount.accountNumber,
          name: sourceAccount.name,
        },
      }),
    )

    return { transfer }
  }
}
