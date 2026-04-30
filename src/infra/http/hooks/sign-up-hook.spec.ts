import { PrismaService } from '@/infra/database/prisma/prisma.service.js'
import { buildBankCustomerDatabaseHooks } from './sign-up-hook.js'
import { vi } from 'vitest'
import type { Queue } from 'bullmq'
import type { CreateBankAccountJobData } from '@/infra/queue/jobs/create-bank-account.job.js'

describe('bank customer database hooks', () => {
  it('assigns the next account number as username for customer users', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi.fn().mockResolvedValue({ accountNumber: 41 }),
        create: vi.fn(),
      },
    } as unknown as PrismaService

    const queue = {
      add: vi.fn(),
    } as unknown as Queue<CreateBankAccountJobData>

    const hooks = buildBankCustomerDatabaseHooks(prisma, queue)
    const result = await hooks.user.create.before({
      id: 'user-1',
      name: 'Ana Souza',
      email: 'ana@example.com',
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      cpf: '52998224725',
      address: 'Rua A, 123',
    })

    expect(result).toEqual({
      data: expect.objectContaining({
        username: '42',
      }),
    })
  })

  it('enqueues a create bank account job after the customer user is created', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi.fn().mockResolvedValue({ accountNumber: 41 }),
        create: vi.fn(),
      },
    } as unknown as PrismaService

    const queue = {
      add: vi.fn().mockResolvedValue(undefined),
    } as unknown as Queue<CreateBankAccountJobData>

    const hooks = buildBankCustomerDatabaseHooks(prisma, queue)

    await hooks.user.create.after({
      id: 'user-1',
      name: 'Ana Souza',
      email: 'ana@example.com',
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      username: '42',
      cpf: '52998224725',
      address: 'Rua A, 123',
    })

    expect(queue.add).toHaveBeenCalledWith('create-bank-account', {
      userId: 'user-1',
      accountNumber: 42,
    })
    expect(prisma.bankAccount.create).not.toHaveBeenCalled()
  })

  it('ignores non-customer users', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
    } as unknown as PrismaService

    const queue = {
      add: vi.fn(),
    } as unknown as Queue<CreateBankAccountJobData>

    const hooks = buildBankCustomerDatabaseHooks(prisma, queue)

    await expect(
      hooks.user.create.before({
        id: 'manager-1',
        name: 'Manager',
        email: 'manager@example.com',
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ).resolves.toBeUndefined()

    await expect(
      hooks.user.create.after({
        id: 'manager-1',
        name: 'Manager',
        email: 'manager@example.com',
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ).resolves.toBeUndefined()

    expect(queue.add).not.toHaveBeenCalled()
    expect(prisma.bankAccount.create).not.toHaveBeenCalled()
  })
})
