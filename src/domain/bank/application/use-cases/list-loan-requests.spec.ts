import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryCustomersRepository } from 'test/repositories/in-memory-customers-repository.js'
import { InMemoryLoanRequestsRepository } from 'test/repositories/in-memory-loan-requests-repository.js'
import { makeAccount } from 'test/factories/make-account.js'
import { makeCustomer } from 'test/factories/make-customer.js'
import { makeLoanRequest } from 'test/factories/make-loan-request.js'
import { ListLoanRequestsUseCase } from './list-loan-requests.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'

let inMemoryLoanRequestsRepository: InMemoryLoanRequestsRepository
let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryCustomersRepository: InMemoryCustomersRepository
let sut: ListLoanRequestsUseCase

describe('List Loan Requests', () => {
  beforeEach(() => {
    inMemoryLoanRequestsRepository = new InMemoryLoanRequestsRepository()
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryCustomersRepository = new InMemoryCustomersRepository()
    sut = new ListLoanRequestsUseCase(
      inMemoryLoanRequestsRepository,
      inMemoryAccountsRepository,
      inMemoryCustomersRepository,
    )
  })

  it('should be able to list all loan requests ordered by newest first', async () => {
    const firstCustomer = makeCustomer({
      name: 'Ana',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('ana@example.com'),
    })
    const secondCustomer = makeCustomer({
      name: 'Bruno',
      cpf: Cpf.create('802.420.760-50'),
      email: Email.create('bruno@example.com'),
    })

    await inMemoryCustomersRepository.create(firstCustomer)
    await inMemoryCustomersRepository.create(secondCustomer)

    const firstAccount = makeAccount({
      accountNumber: 1,
      customerId: firstCustomer.id,
    })
    const secondAccount = makeAccount({
      accountNumber: 2,
      customerId: secondCustomer.id,
    })

    await inMemoryAccountsRepository.create(firstAccount)
    await inMemoryAccountsRepository.create(secondAccount)

    const olderLoan = makeLoanRequest({
      accountId: firstAccount.id,
      amount: 10000,
      reason: 'Capital de giro',
      requestedAt: new Date('2026-01-01T10:00:00.000Z'),
    })

    const newerLoan = makeLoanRequest({
      accountId: secondAccount.id,
      amount: 20000,
      reason: 'Reforma',
      status: 'APPROVED',
      requestedAt: new Date('2026-01-02T10:00:00.000Z'),
      reviewedAt: new Date('2026-01-03T10:00:00.000Z'),
    })

    await inMemoryLoanRequestsRepository.create(olderLoan)
    await inMemoryLoanRequestsRepository.create(newerLoan)

    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.loans).toHaveLength(2)

      expect(result.value.loans[0]).toMatchObject({
        loanRequestId: newerLoan.id.toString(),
        accountNumber: 2,
        customerName: 'Bruno',
        amount: 20000,
        reason: 'Reforma',
        status: 'APPROVED',
      })

      expect(result.value.loans[1]).toMatchObject({
        loanRequestId: olderLoan.id.toString(),
        accountNumber: 1,
        customerName: 'Ana',
        amount: 10000,
        reason: 'Capital de giro',
        status: 'PENDING',
      })
    }
  })

  it('should be able to filter loan requests by status', async () => {
    const customer = makeCustomer({
      name: 'Ana',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('ana@example.com'),
    })

    await inMemoryCustomersRepository.create(customer)

    const account = makeAccount({
      accountNumber: 1,
      customerId: customer.id,
    })

    await inMemoryAccountsRepository.create(account)

    const pendingLoan = makeLoanRequest({
      accountId: account.id,
      status: 'PENDING',
      requestedAt: new Date('2026-01-01T10:00:00.000Z'),
    })

    const approvedLoan = makeLoanRequest({
      accountId: account.id,
      status: 'APPROVED',
      requestedAt: new Date('2026-01-02T10:00:00.000Z'),
      reviewedAt: new Date('2026-01-03T10:00:00.000Z'),
    })

    await inMemoryLoanRequestsRepository.create(pendingLoan)
    await inMemoryLoanRequestsRepository.create(approvedLoan)

    const result = await sut.execute({
      status: 'PENDING',
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.loans).toHaveLength(1)
      expect(result.value.loans[0].loanRequestId).toEqual(
        pendingLoan.id.toString(),
      )
      expect(result.value.loans[0].status).toEqual('PENDING')
    }
  })
})
