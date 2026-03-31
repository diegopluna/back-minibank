import { Account } from '../../enterprise/entities/account.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { Either, left, right } from '@/core/either.js'
import { CustomersRepository } from '../repositories/customers-repository.js'
import { Customer } from '../../enterprise/entities/customer.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'
import { CPFAlreadyInUse } from './errors/cpf-already-in-use.js'
import { EmailAlreadyInUse } from './errors/email-already-in-use.js'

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

export class OpenAccountUseCase {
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
