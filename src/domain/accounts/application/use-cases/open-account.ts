import { AppError } from '@/core/errors/app-error.js'
import type { PasswordHasher } from '@/domain/identity/application/cryptography/password-hasher.js'
import type { AccountsRepository } from '@/domain/accounts/application/repositories/accounts-repository.js'
import type { StatementEntriesRepository } from '@/domain/accounts/application/repositories/statement-entries-repository.js'
import type { AccountNumberGenerator } from '@/domain/accounts/application/services/account-number-generator.js'
import { Account } from '../../enterprise/entities/account.js'
import { StatementEntry } from '../../enterprise/entities/statement-entry.js'
import { Address } from '../../enterprise/entities/value-objects/address.js'
import { Cpf } from '../../enterprise/entities/value-objects/cpf.js'
import { Email } from '../../enterprise/entities/value-objects/email.js'
import { Money } from '../../enterprise/entities/value-objects/money.js'

interface OpenAccountUseCaseRequest {
  name: string
  cpf: string
  email: string
  password: string
  address: {
    street: string
    number: string
    neighborhood: string
    city: string
    state: string
    zipCode: string
    complement?: string
  }
}

interface OpenAccountUseCaseResponse {
  account: Account
}

export class OpenAccountUseCase {
  private static readonly OPENING_BONUS = Money.create(5000)

  constructor(
    private accountsRepository: AccountsRepository,
    private statementEntriesRepository: StatementEntriesRepository,
    private passwordHasher: PasswordHasher,
    private accountNumberGenerator: AccountNumberGenerator,
  ) {}

  async execute({
    name,
    cpf,
    email,
    password,
    address,
  }: OpenAccountUseCaseRequest): Promise<OpenAccountUseCaseResponse> {
    if (password.length < 8) {
      throw new AppError(
        'accounts.password.invalid',
        'Password must have at least 8 characters.',
      )
    }

    const normalizedCpf = Cpf.create(cpf)
    const normalizedEmail = Email.create(email)

    const accountWithSameCpf =
      await this.accountsRepository.findByCpf(normalizedCpf)

    if (accountWithSameCpf) {
      throw new AppError('accounts.cpf.duplicate', 'CPF is already in use.')
    }

    const accountWithSameEmail =
      await this.accountsRepository.findByEmail(normalizedEmail)

    if (accountWithSameEmail) {
      throw new AppError('accounts.email.duplicate', 'Email is already in use.')
    }

    const accountNumber = await this.accountNumberGenerator.next()
    const accountWithSameNumber =
      await this.accountsRepository.findByAccountNumber(accountNumber)

    if (accountWithSameNumber) {
      throw new AppError(
        'accounts.account-number.duplicate',
        'Account number is already in use.',
      )
    }

    const account = Account.create({
      name,
      cpf: normalizedCpf,
      email: normalizedEmail,
      address: Address.create(address),
      hashedPassword: await this.passwordHasher.hash(password),
      accountNumber,
      balance: OpenAccountUseCase.OPENING_BONUS,
    })

    const openingBonusEntry = StatementEntry.create({
      accountId: account.id,
      type: 'opening-bonus',
      amount: OpenAccountUseCase.OPENING_BONUS,
    })

    await this.accountsRepository.create(account)
    await this.statementEntriesRepository.create(openingBonusEntry)

    return { account }
  }
}
