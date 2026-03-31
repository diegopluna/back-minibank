import { CustomersRepository } from '@/domain/bank/application/repositories/customers-repository'
import { Customer } from '@/domain/bank/enterprise/entities/customer'

export class InMemoryCustomersRepository implements CustomersRepository {
  public items: Customer[] = []

  async create(customer: Customer) {
    this.items.push(customer)
  }

  async findByCpf(cpf: string) {
    return this.items.find((item) => item.cpf.value === cpf) ?? null
  }

  async findById(id: string) {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findByEmail(email: string) {
    return this.items.find((item) => item.email.value === email) ?? null
  }
}
