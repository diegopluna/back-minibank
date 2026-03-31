import { Account } from '../../enterprise/entities/account'
import { AccountsRepository } from '../repositories/accounts-repository'
import { Either, left, right } from '@/core/either'
import { CustomersRepository } from '../repositories/customers-repository'
import { Customer } from '../../enterprise/entities/customer'
import { Cpf } from '../../enterprise/entities/value-objects/cpf'
import { Email } from '../../enterprise/entities/value-objects/email'
import { CPFAlreadyInUse } from './errors/cpf-already-in-use'
import { EmailAlreadyInUse } from './errors/email-already-in-use'

interface OpenAccountUseCaseRequest {
  name: string
  cpf: Cpf
  address: string
  email: Email
}

type OpenAccountUseCaseResponse = Either<
  CPFAlreadyInUse | EmailAlreadyInUse,
  { account: Account; customer: Customer }
>

export class CreateAccountUseCase {
  constructor(
    private customersRepository: CustomersRepository,
    private accountsRepository: AccountsRepository,
  ) {}

  async execute({
    name,
    cpf,
    address,
    email,
  }: OpenAccountUseCaseRequest): Promise<OpenAccountUseCaseResponse> {
    const [existingCpf, existingEmail] = await Promise.all([
      this.customersRepository.findByCpf(cpf.value),
      this.customersRepository.findByEmail(email.value),
    ])
    if (existingCpf) return left(new CPFAlreadyInUse(cpf))
    if (existingEmail) return left(new EmailAlreadyInUse(email))

    const customer = Customer.create({
      name,
      cpf,
      address,
      email,
    })

    const account = Account.create({
      accountNumber: await this.accountsRepository.getNextAccountNumber(),
      balance: 5000,
      customerId: customer.id,
    })

    // Como garantir transacao unica aqui??
    await this.customersRepository.create(customer)
    await this.accountsRepository.create(account)
    return right({ customer, account })
  }
}
