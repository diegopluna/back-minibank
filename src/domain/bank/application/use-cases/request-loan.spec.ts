import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryLoanRequestsRepository } from 'test/repositories/in-memory-loan-requests-repository.js'
import { makeAccount } from 'test/factories/make-account.js'
import { RequestLoanUseCase } from './request-loan.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'
import { InvalidLoanAmountError } from './errors/invalid-loan-amount-error.js'
import { InvalidLoanReasonError } from './errors/invalid-loan-reason-error.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryLoanRequestsRepository: InMemoryLoanRequestsRepository
let sut: RequestLoanUseCase

describe('Request Loan', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryLoanRequestsRepository = new InMemoryLoanRequestsRepository()
    sut = new RequestLoanUseCase(
      inMemoryAccountsRepository,
      inMemoryLoanRequestsRepository,
    )
  })

  it('should be able to request a loan', async () => {
    const account = makeAccount({
      accountNumber: 1,
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      accountNumber: account.accountNumber,
      amount: 10000,
      reason: 'Capital de giro',
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.loanRequest.status).toEqual('PENDING')
      expect(result.value.loanRequest.amount).toEqual(10000)
      expect(result.value.loanRequest.reason).toEqual('Capital de giro')
    }

    expect(inMemoryLoanRequestsRepository.items).toHaveLength(1)
  })

  it('should not be able to request a loan for an unknown account', async () => {
    const result = await sut.execute({
      accountNumber: 999999,
      amount: 10000,
      reason: 'Capital de giro',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AccountNotFoundError)
    }

    expect(inMemoryLoanRequestsRepository.items).toHaveLength(0)
  })

  it('should not be able to request a loan with zero amount', async () => {
    const account = makeAccount({
      accountNumber: 1,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      accountNumber: account.accountNumber,
      amount: 0,
      reason: 'Capital de giro',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InvalidLoanAmountError)
    }

    expect(inMemoryLoanRequestsRepository.items).toHaveLength(0)
  })

  it('should not be able to request a loan with negative amount', async () => {
    const account = makeAccount({
      accountNumber: 1,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      accountNumber: account.accountNumber,
      amount: -500,
      reason: 'Capital de giro',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InvalidLoanAmountError)
    }

    expect(inMemoryLoanRequestsRepository.items).toHaveLength(0)
  })

  it('should not be able to request a loan with blank reason', async () => {
    const account = makeAccount({
      accountNumber: 1,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      accountNumber: account.accountNumber,
      amount: 10000,
      reason: '   ',
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InvalidLoanReasonError)
    }

    expect(inMemoryLoanRequestsRepository.items).toHaveLength(0)
  })
})
