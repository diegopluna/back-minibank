import { PrismaService } from '@/infra/database/prisma/prisma.service.js'
import { buildBankCustomerDatabaseHooks } from './sign-up-hook.js'
import { vi } from 'vitest'

describe('bank customer database hooks', () => {
  it('assigns the next account number as username for customer users', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi.fn().mockResolvedValue({ accountNumber: 41 }),
        create: vi.fn(),
      },
    } as unknown as PrismaService

    const hooks = buildBankCustomerDatabaseHooks(prisma)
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

  it('creates a bank account after the customer user is created', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi
          .fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ accountNumber: 41 }),
        create: vi.fn().mockResolvedValue(undefined),
      },
    } as unknown as PrismaService

    const hooks = buildBankCustomerDatabaseHooks(prisma)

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

    expect(prisma.bankAccount.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        accountNumber: 42,
        balance: 5000,
        customerId: 'user-1',
      }),
    })
  })

  it('ignores non-customer users', async () => {
    const prisma = {
      bankAccount: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
    } as unknown as PrismaService

    const hooks = buildBankCustomerDatabaseHooks(prisma)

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

    expect(prisma.bankAccount.findFirst).not.toHaveBeenCalled()
    expect(prisma.bankAccount.create).not.toHaveBeenCalled()
  })
})
