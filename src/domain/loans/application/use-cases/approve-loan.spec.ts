import { Account } from '@/domain/accounts/enterprise/entities/account.js'
import { StatementEntry } from '@/domain/accounts/enterprise/entities/statement-entry.js'
import { Address } from '@/domain/accounts/enterprise/entities/value-objects/address.js'
import { Cpf } from '@/domain/accounts/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/accounts/enterprise/entities/value-objects/email.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import type { AuthenticatedUser } from '@/domain/identity/application/authorization/ensure-user-role.js'
import { InMemoryAccountsRepository } from '@test/repositories/in-memory-accounts-repository.js'
import { InMemoryLoansRepository } from '@test/repositories/in-memory-loans-repository.js'
import { InMemoryStatementEntriesRepository } from '@test/repositories/in-memory-statement-entries-repository.js'
import { FakeTransactionManager } from '@test/services/fake-transaction-manager.js'
import { Loan } from '../../enterprise/entities/loan.js'
import { ApproveLoanUseCase } from './approve-loan.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryLoansRepository: InMemoryLoansRepository
let inMemoryStatementEntriesRepository: InMemoryStatementEntriesRepository
let fakeTransactionManager: FakeTransactionManager
let sut: ApproveLoanUseCase

describe('Approve loan', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryLoansRepository = new InMemoryLoansRepository()
    inMemoryStatementEntriesRepository =
      new InMemoryStatementEntriesRepository()
    fakeTransactionManager = new FakeTransactionManager()
    sut = new ApproveLoanUseCase(
      inMemoryLoansRepository,
      inMemoryAccountsRepository,
      inMemoryStatementEntriesRepository,
      fakeTransactionManager,
    )
  })

  it('should allow an authenticated manager to approve a pending loan and credit the account', async () => {
    const account = Account.create({
      name: 'Maria Silva',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(5000),
    })

    const loan = Loan.create({
      accountId: account.id,
      amount: Money.create(100000),
      reason: 'Capital de giro',
    })

    await inMemoryAccountsRepository.create(account)
    await inMemoryLoansRepository.create(loan)

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    const result = await sut.execute({
      user: manager,
      loanId: loan.id,
    })

    const approvalEntry = result.loan.history[1]

    expect(result.loan.status).toBe('approved')
    expect(result.loan.history).toHaveLength(2)
    expect(approvalEntry).toBeDefined()
    expect(approvalEntry?.type).toBe('approved')
    expect(approvalEntry?.actor?.identifier).toBe('gerencia')
    expect(account.balance.cents).toBe(105000)
    expect(inMemoryStatementEntriesRepository.items).toHaveLength(1)

    const statementEntry = inMemoryStatementEntriesRepository.items[0]

    expect(statementEntry).toBeInstanceOf(StatementEntry)
    expect(statementEntry?.type).toBe('loan-disbursed')
    expect(statementEntry?.referenceId).toBe(loan.id)
    expect(statementEntry?.amount.cents).toBe(100000)
    expect(fakeTransactionManager.executions).toBe(1)
  })

  it('should reject changing an already decided loan', async () => {
    const account = Account.create({
      name: 'Maria Silva',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(5000),
    })

    const loan = Loan.create({
      accountId: account.id,
      amount: Money.create(100000),
      reason: 'Capital de giro',
      status: 'approved',
      history: [
        {
          type: 'requested',
          description: 'Loan request created.',
          createdAt: new Date('2026-03-17T10:00:00.000Z'),
        },
        {
          type: 'approved',
          description: 'Loan approved.',
          createdAt: new Date('2026-03-17T11:00:00.000Z'),
          actor: {
            role: 'manager',
            id: 'manager-1',
            identifier: 'gerencia',
          },
        },
      ],
    })

    await inMemoryAccountsRepository.create(account)
    await inMemoryLoansRepository.create(loan)

    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    await expect(
      sut.execute({
        user: manager,
        loanId: loan.id,
      }),
    ).rejects.toThrow('Loan decision cannot be changed.')
  })
})
