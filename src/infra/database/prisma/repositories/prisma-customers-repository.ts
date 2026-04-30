import { CustomersRepository } from '@/domain/bank/application/repositories/customers-repository.js'
import { Customer } from '@/domain/bank/enterprise/entities/customer.js'
import { PrismaCustomerMapper } from '../mappers/prisma-customer-mapper.js'
import { PrismaService } from '../prisma.service.js'
import { getClient } from '../prisma-transaction-manager.js'

export class PrismaCustomersRepository implements CustomersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Customer | null> {
    const user = await getClient(this.prisma).user.findUnique({
      where: { id },
    })

    if (!user || !user.cpf || !user.address) {
      return null
    }

    return PrismaCustomerMapper.toDomain(user)
  }

  async findByCpf(cpf: string): Promise<Customer | null> {
    const user = await getClient(this.prisma).user.findUnique({
      where: { cpf },
    })

    if (!user || !user.cpf || !user.address) {
      return null
    }

    return PrismaCustomerMapper.toDomain(user)
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const user = await getClient(this.prisma).user.findUnique({
      where: { email },
    })

    if (!user || !user.cpf || !user.address) {
      return null
    }

    return PrismaCustomerMapper.toDomain(user)
  }

  async findByAccountNumber(accountNumber: number): Promise<Customer | null> {
    const user = await getClient(this.prisma).user.findUnique({
      where: { username: String(accountNumber) },
    })

    if (!user || !user.cpf || !user.address) {
      return null
    }

    return PrismaCustomerMapper.toDomain(user)
  }
}
