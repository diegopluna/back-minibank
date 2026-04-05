import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { Customer } from '@/domain/bank/enterprise/entities/customer.js'
import { Cpf } from '@/domain/bank/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/bank/enterprise/entities/value-objects/email.js'
import { User as PrismaUser } from '@/infra/generated/prisma/client.js'

export class PrismaCustomerMapper {
  static toDomain(raw: PrismaUser): Customer {
    return Customer.create(
      {
        name: raw.name,
        email: Email.create(raw.email),
        cpf: Cpf.create(raw.cpf!),
        address: raw.address!,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    )
  }
}
