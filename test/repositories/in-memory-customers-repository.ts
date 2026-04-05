import { CustomersRepository } from '@/domain/bank/application/repositories/customers-repository.js'
import { Customer } from '@/domain/bank/enterprise/entities/customer.js'

export class InMemoryCustomersRepository implements CustomersRepository {
  public items: Customer[] = []

  async findByCpf(cpf: string) {
    return this.items.find((item) => item.cpf.value === cpf) ?? null
  }

  async findById(id: string) {
    return this.items.find((item) => item.id.toString() === id) ?? null
  }

  async findByEmail(email: string) {
    return this.items.find((item) => item.email.value === email) ?? null
  }

  async findByAccountNumber(_accountNumber: number) {
    return null
  }
}
