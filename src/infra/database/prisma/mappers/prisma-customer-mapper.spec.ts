import { PrismaCustomerMapper } from './prisma-customer-mapper.js'
import { User as PrismaUser } from '@/infra/generated/prisma/client.js'

describe('PrismaCustomerMapper', () => {
  it('maps a Better Auth user into a bank customer', () => {
    const rawUser: PrismaUser = {
      id: 'customer-1',
      name: 'Ana Souza',
      email: 'ana@example.com',
      emailVerified: false,
      image: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      username: '12345',
      displayUsername: null,
      role: 'customer',
      banned: false,
      banReason: null,
      banExpires: null,
      address: 'Rua A, 123',
      cpf: '52998224725',
    }

    const customer = PrismaCustomerMapper.toDomain(rawUser)

    expect(customer.id.toString()).toEqual('customer-1')
    expect(customer.name).toEqual('Ana Souza')
    expect(customer.email.value).toEqual('ana@example.com')
    expect(customer.cpf.value).toEqual('52998224725')
    expect(customer.address).toEqual('Rua A, 123')
  })
})
