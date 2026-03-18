import { TransactionManager } from '@/core/application/transaction-manager.js'
import { AppError } from '@/core/errors/app-error.js'
import type { AccountsRepository } from '@/domain/accounts/application/repositories/accounts-repository.js'
import type { StatementEntriesRepository } from '@/domain/accounts/application/repositories/statement-entries-repository.js'
import { StatementEntry } from '@/domain/accounts/enterprise/entities/statement-entry.js'
import {
  ensureUserRole,
  type AuthenticatedUser,
} from '@/domain/identity/application/authorization/ensure-user-role.js'
import type { LoansRepository } from '../repositories/loans-repository.js'

interface ApproveLoanUseCaseRequest {
  user: AuthenticatedUser
  loanId: string
}

interface ApproveLoanUseCaseResponse {
  loan: Awaited<ReturnType<LoansRepository['findById']>> extends infer T
    ? Exclude<T, null>
    : never
}

export class ApproveLoanUseCase {
  constructor(
    private loansRepository: LoansRepository,
    private accountsRepository: AccountsRepository,
    private statementEntriesRepository: StatementEntriesRepository,
    private transactionManager: TransactionManager,
  ) {}

  async execute({
    user,
    loanId,
  }: ApproveLoanUseCaseRequest): Promise<ApproveLoanUseCaseResponse> {
    ensureUserRole(user, 'manager')

    const loan = await this.loansRepository.findById(loanId)

    if (!loan) {
      throw new AppError('loans.not-found', 'Loan not found.')
    }

    const account = await this.accountsRepository.findById(loan.accountId)

    if (!account) {
      throw new AppError('accounts.not-found', 'Account not found.')
    }

    await this.transactionManager.run(async () => {
      loan.approve({
        id: user.managerId,
        identifier: user.identifier,
      })

      account.credit(loan.amount)

      await this.accountsRepository.save(account)
      await this.loansRepository.save(loan)
      await this.statementEntriesRepository.create(
        StatementEntry.create({
          accountId: account.id,
          type: 'loan-disbursed',
          amount: loan.amount,
          referenceId: loan.id,
        }),
      )
    })

    return { loan }
  }
}
