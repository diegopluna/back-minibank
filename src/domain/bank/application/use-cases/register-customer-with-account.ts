import { Either, left, right } from '@/core/either.js'
import { Account } from '../../enterprise/entities/account.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'
import { AccountsRepository } from '../repositories/accounts-repository.js'
import { CustomersRepository } from '../repositories/customers-repository.js'
import { AuthGateway } from '../gateways/auth-gateway.js'
import { CPFAlreadyInUse } from './errors/cpf-already-in-use.js'
import { EmailAlreadyInUse } from './errors/email-already-in-use.js'
import { Customer } from '../../enterprise/entities/customer.js'
import { PrismaCustomerMapper } from '@/infra/database/prisma/mappers/prisma-customer-mapper.js'

interface RegisterCustomerWithAccountUseCaseRequest {
  name: string
  cpf: Cpf
  address: string
  email: Email
  password: string
}

type RegisterCustomerWithAccountUseCaseResponse = Either<
  CPFAlreadyInUse | EmailAlreadyInUse,
  {
    customer: Customer
    account: Account
  }
>

export class RegisterCustomerWithAccountUseCase {
  constructor(
    private customersRepository: CustomersRepository,
    private accountsRepository: AccountsRepository,
    private authGateway: AuthGateway,
  ) {}

  async execute({
    name,
    cpf,
    address,
    email,
    password,
  }: RegisterCustomerWithAccountUseCaseRequest): Promise<RegisterCustomerWithAccountUseCaseResponse> {
    const [existingCpf, existingEmail] = await Promise.all([
      this.customersRepository.findByCpf(cpf.value),
      this.customersRepository.findByEmail(email.value),
    ])

    if (existingCpf) {
      return left(new CPFAlreadyInUse(cpf))
    }

    if (existingEmail) {
      return left(new EmailAlreadyInUse(email))
    }

    const nextAccountNumber =
      await this.accountsRepository.getNextAccountNumber()

    const user = await this.authGateway.createCustomerUser({
      name,
      email: email.value,
      password,
      username: String(nextAccountNumber),
      cpf: cpf.value,
      address,
    })

    const customer = PrismaCustomerMapper.toDomain(user)

    const account = Account.create({
      accountNumber: nextAccountNumber,
      balance: 5000,
      customerId: customer.id,
    })

    await this.accountsRepository.create(account)

    return right({
      customer,
      account,
    })
  }
}
