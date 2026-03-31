import { Customer } from '../../enterprise/entities/customer.js'

export interface CustomersRepository {
  create(customer: Customer): Promise<void>
  findById(id: string): Promise<Customer | null>
  findByCpf(cpf: string): Promise<Customer | null>
  findByEmail(email: string): Promise<Customer | null>
}
