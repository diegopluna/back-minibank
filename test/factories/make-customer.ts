import {
  Customer,
  CustomerProps,
} from '@/domain/bank/enterprise/entities/customer.js'
import { Cpf } from '@/domain/bank/enterprise/entities/value-objects/cpf.js'
import { Email } from '@/domain/bank/enterprise/entities/value-objects/email.js'
import { faker } from '@faker-js/faker'

export function makeCustomer(override: Partial<CustomerProps> = {}) {
  const customer = Customer.create({
    name: faker.person.fullName(),
    cpf: Cpf.create('529.982.247-25'), // Preciso de um gerador...
    address: faker.location.streetAddress(),
    email: Email.create(faker.internet.email()),
    ...override,
  })

  return customer
}
