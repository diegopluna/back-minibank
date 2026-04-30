import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryLoanRequestsRepository } from 'test/repositories/in-memory-loan-requests-repository.js'
import { InMemoryTransactionManager } from 'test/repositories/in-memory-transaction-manager.js'
import { makeAccount } from 'test/factories/make-account.js'
import { makeLoanRequest } from 'test/factories/make-loan-request.js'
import { ReviewLoanRequestUseCase } from './review-loan-request.js'
import { LoanRequestNotFoundError } from './errors/loan-request-not-found-error.js'
import { LoanRequestAlreadyReviewedError } from './errors/loan-request-already-reviewed-error.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryLoanRequestsRepository: InMemoryLoanRequestsRepository
let inMemoryTransactionManager: InMemoryTransactionManager
let sut: ReviewLoanRequestUseCase

describe('Review Loan Request', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryLoanRequestsRepository = new InMemoryLoanRequestsRepository()
    inMemoryTransactionManager = new InMemoryTransactionManager()
    sut = new ReviewLoanRequestUseCase(
      inMemoryLoanRequestsRepository,
      inMemoryAccountsRepository,
      inMemoryTransactionManager,
    )
  })

  it('should approve a loan request and credit account balance', async () => {
    const account = makeAccount({
      accountNumber: 1,
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const loanRequest = makeLoanRequest({
      accountId: account.id,
      amount: 2500,
      reason: 'Compra de equipamento',
    })

    await inMemoryLoanRequestsRepository.create(loanRequest)

    const result = await sut.execute({
      loanRequestId: loanRequest.id.toString(),
      decision: 'APPROVE',
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.loanRequest.status).toEqual('APPROVED')
      expect(result.value.newBalance).toEqual(7500)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(7500)
    expect(inMemoryLoanRequestsRepository.items[0].status).toEqual('APPROVED')
    expect(inMemoryLoanRequestsRepository.items[0].reviewedAt).toBeDefined()
  })

  it('should reject a loan request without changing account balance', async () => {
    const account = makeAccount({
      accountNumber: 1,
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const loanRequest = makeLoanRequest({
      accountId: account.id,
      amount: 2500,
      reason: 'Compra de equipamento',
    })

    await inMemoryLoanRequestsRepository.create(loanRequest)

    const result = await sut.execute({
      loanRequestId: loanRequest.id.toString(),
      decision: 'REJECT',
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.loanRequest.status).toEqual('REJECTED')
      expect(result.value.newBalance).toBeUndefined()
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
    expect(inMemoryLoanRequestsRepository.items[0].status).toEqual('REJECTED')
    expect(inMemoryLoanRequestsRepository.items[0].reviewedAt).toBeDefined()
  })

  it('should not review a non-existing loan request', async () => {
    const result = await sut.execute({
      loanRequestId: 'non-existing-id',
      decision: 'APPROVE',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(LoanRequestNotFoundError)
    }
  })

  it('should not approve an already reviewed loan request', async () => {
    const account = makeAccount({
      accountNumber: 1,
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const loanRequest = makeLoanRequest({
      accountId: account.id,
      amount: 2500,
    })

    loanRequest.approve()
    await inMemoryLoanRequestsRepository.create(loanRequest)

    const result = await sut.execute({
      loanRequestId: loanRequest.id.toString(),
      decision: 'APPROVE',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(LoanRequestAlreadyReviewedError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
  })

  it('should not reject an already reviewed loan request', async () => {
    const account = makeAccount({
      accountNumber: 1,
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const loanRequest = makeLoanRequest({
      accountId: account.id,
      amount: 2500,
    })

    loanRequest.reject()
    await inMemoryLoanRequestsRepository.create(loanRequest)

    const result = await sut.execute({
      loanRequestId: loanRequest.id.toString(),
      decision: 'REJECT',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(LoanRequestAlreadyReviewedError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
  })
})
