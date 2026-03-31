import { faker } from '@faker-js/faker'
import { InMemoryAccountsRepository } from 'test/repositories/in-memory-accounts-repository.js'
import { InMemoryTransfersRepository } from 'test/repositories/in-memory-transfers-repository.js'
import { makeAccount } from 'test/factories/make-account.js'
import { ListAccountTransfersUseCase } from './list-account-transfers.js'
import { Transfer } from '../../enterprise/entities/transfer.js'
import { AccountNotFoundError } from './errors/account-not-found-error.js'

let inMemoryAccountsRepository: InMemoryAccountsRepository
let inMemoryTransfersRepository: InMemoryTransfersRepository
let sut: ListAccountTransfersUseCase

describe('List Account Transfers', () => {
  beforeEach(() => {
    inMemoryAccountsRepository = new InMemoryAccountsRepository()
    inMemoryTransfersRepository = new InMemoryTransfersRepository()
    sut = new ListAccountTransfersUseCase(
      inMemoryAccountsRepository,
      inMemoryTransfersRepository,
    )
  })

  it('should be able to list sent and received transfers ordered by newest first', async () => {
    const mainAccount = makeAccount({
      accountNumber: faker.number.int({ min: 1, max: 99999 }),
      balance: 5000,
    })

    const otherAccount = makeAccount({
      accountNumber: faker.number.int({ min: 100000, max: 199999 }),
      balance: 5000,
    })

    await inMemoryAccountsRepository.create(mainAccount)
    await inMemoryAccountsRepository.create(otherAccount)

    const sentTransfer = Transfer.create({
      fromAccountId: mainAccount.id,
      toAccountId: otherAccount.id,
      amount: 1000,
      createdAt: new Date('2026-01-01T10:00:00.000Z'),
    })

    const receivedTransfer = Transfer.create({
      fromAccountId: otherAccount.id,
      toAccountId: mainAccount.id,
      amount: 700,
      createdAt: new Date('2026-01-02T10:00:00.000Z'),
    })

    await inMemoryTransfersRepository.create(sentTransfer)
    await inMemoryTransfersRepository.create(receivedTransfer)

    const result = await sut.execute({
      accountNumber: mainAccount.accountNumber,
    })

    expect(result.isRight()).toBe(true)

    if (result.isRight()) {
      expect(result.value.transfers).toHaveLength(2)

      expect(result.value.transfers[0]).toMatchObject({
        transferId: receivedTransfer.id.toString(),
        direction: 'RECEIVED',
        otherAccountNumber: otherAccount.accountNumber,
        amount: 700,
      })

      expect(result.value.transfers[1]).toMatchObject({
        transferId: sentTransfer.id.toString(),
        direction: 'SENT',
        otherAccountNumber: otherAccount.accountNumber,
        amount: 1000,
      })
    }
  })

  it('should not be able to list transfers of an unknown account', async () => {
    const result = await sut.execute({
      accountNumber: 999999,
    })

    expect(result.isLeft()).toBe(true)

    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AccountNotFoundError)
    }
  })
})
