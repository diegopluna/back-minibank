import { PrismaService } from '../prisma.service.js'
import { PrismaCustomersRepository } from './prisma-customers-repository.js'
import { vi } from 'vitest'

describe('PrismaCustomersRepository', () => {
  it('returns null when the user is not a bank customer', async () => {
    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'manager-1',
          name: 'Manager',
          email: 'manager@example.com',
          emailVerified: true,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          username: '9999',
          displayUsername: null,
          role: 'manager',
          banned: false,
          banReason: null,
          banExpires: null,
          address: null,
          cpf: null,
        }),
      },
    } as unknown as PrismaService

    const repository = new PrismaCustomersRepository(prisma)

    await expect(repository.findByCpf('52998224725')).resolves.toBeNull()
  })

  it('looks up customers by account number through username', async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: 'customer-1',
      name: 'Ana Souza',
      email: 'ana@example.com',
      emailVerified: true,
      image: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      username: '123',
      displayUsername: null,
      role: 'customer',
      banned: false,
      banReason: null,
      banExpires: null,
      address: 'Rua A, 123',
      cpf: '52998224725',
    })

    const prisma = {
      user: {
        findUnique,
      },
    } as unknown as PrismaService

    const repository = new PrismaCustomersRepository(prisma)
    const customer = await repository.findByAccountNumber(123)

    expect(findUnique).toHaveBeenCalledWith({
      where: { username: '123' },
    })
    expect(customer?.id.toString()).toEqual('customer-1')
  })
})
