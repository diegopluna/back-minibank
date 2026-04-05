import { Customer } from '../../enterprise/entities/customer.js'

export interface CustomersRepository {
  findById(id: string): Promise<Customer | null>
  findByCpf(cpf: string): Promise<Customer | null>
  findByEmail(email: string): Promise<Customer | null>
  findByAccountNumber(accountNumber: number): Promise<Customer | null>
}
