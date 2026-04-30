import { faker } from '@faker-js/faker'
import { TransferBetweenAccountsUseCase } from './transfer-between-accounts.js'
import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryTransfersRepository } from 'test/repositories/in-memory-transfers-repository.js'
import { InMemoryTransactionManager } from 'test/repositories/in-memory-transaction-manager.js'
import { makeAccount } from 'test/factories/make-account.js'
import { InvalidTransferAmountError } from './errors/invalid-transfer-amount-error.js'
import { InsufficientBalanceError } from './errors/insufficient-balance-error.js'
import { CannotTransferToSameAccountError } from './errors/cannot-transfer-to-same-account-error.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryTransfersRepository: InMemoryTransfersRepository
let inMemoryTransactionManager: InMemoryTransactionManager
let sut: TransferBetweenAccountsUseCase

describe('Transfer Between Accounts', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryTransfersRepository = new InMemoryTransfersRepository()
    inMemoryTransactionManager = new InMemoryTransactionManager()
    sut = new TransferBetweenAccountsUseCase(
      inMemoryAccountsRepository,
      inMemoryTransfersRepository,
      inMemoryTransactionManager,
    )
  })

  it('should be able to transfer between accounts', async () => {
    const fromAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })
    const toAccount = makeAccount({
      accountNumber: faker.number.int({ min: 100000, max: 199999 }),
      balance: 1000,
    })

    await inMemoryAccountsRepository.create(fromAccount)
    await inMemoryAccountsRepository.create(toAccount)

    const result = await sut.execute({
      fromAccountNumber: fromAccount.accountNumber,
      toAccountNumber: toAccount.accountNumber,
      amount: 1500,
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.fromBalance).toEqual(3500)
      expect(result.value.toBalance).toEqual(2500)
      expect(result.value.transfer.id.toString()).toBeTruthy()
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(3500)
    expect(inMemoryAccountsRepository.items[1].balance).toEqual(2500)
    expect(inMemoryTransfersRepository.items).toHaveLength(1)
  })

  it('should not be able to transfer with a negative amount', async () => {
    const fromAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })
    const toAccount = makeAccount({
      accountNumber: faker.number.int({ min: 100000, max: 199999 }),
      balance: 1000,
    })

    await inMemoryAccountsRepository.create(fromAccount)
    await inMemoryAccountsRepository.create(toAccount)

    const result = await sut.execute({
      fromAccountNumber: fromAccount.accountNumber,
      toAccountNumber: toAccount.accountNumber,
      amount: -100,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InvalidTransferAmountError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
    expect(inMemoryAccountsRepository.items[1].balance).toEqual(1000)
    expect(inMemoryTransfersRepository.items).toHaveLength(0)
  })

  it('should not be able to transfer with zero amount', async () => {
    const fromAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })
    const toAccount = makeAccount({
      accountNumber: faker.number.int({ min: 100000, max: 199999 }),
      balance: 1000,
    })

    await inMemoryAccountsRepository.create(fromAccount)
    await inMemoryAccountsRepository.create(toAccount)

    const result = await sut.execute({
      fromAccountNumber: fromAccount.accountNumber,
      toAccountNumber: toAccount.accountNumber,
      amount: 0,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InvalidTransferAmountError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
    expect(inMemoryAccountsRepository.items[1].balance).toEqual(1000)
    expect(inMemoryTransfersRepository.items).toHaveLength(0)
  })

  it('should not be able to transfer when balance is insufficient', async () => {
    const fromAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 1000,
    })
    const toAccount = makeAccount({
      accountNumber: faker.number.int({ min: 100000, max: 199999 }),
      balance: 500,
    })

    await inMemoryAccountsRepository.create(fromAccount)
    await inMemoryAccountsRepository.create(toAccount)

    const result = await sut.execute({
      fromAccountNumber: fromAccount.accountNumber,
      toAccountNumber: toAccount.accountNumber,
      amount: 1500,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InsufficientBalanceError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(1000)
    expect(inMemoryAccountsRepository.items[1].balance).toEqual(500)
    expect(inMemoryTransfersRepository.items).toHaveLength(0)
  })

  it('should not be able to transfer to the same account', async () => {
    const account = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(account)

    const result = await sut.execute({
      fromAccountNumber: account.accountNumber,
      toAccountNumber: account.accountNumber,
      amount: 100,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(CannotTransferToSameAccountError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
    expect(inMemoryTransfersRepository.items).toHaveLength(0)
  })

  it('should not be able to transfer to an unknown destination account', async () => {
    const fromAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(fromAccount)

    const result = await sut.execute({
      fromAccountNumber: fromAccount.accountNumber,
      toAccountNumber: 999999,
      amount: 100,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AccountNotFoundError)
    }

    expect(inMemoryAccountsRepository.items[0].balance).toEqual(5000)
    expect(inMemoryTransfersRepository.items).toHaveLength(0)
  })
})
