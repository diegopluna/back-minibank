import { Entity } from '@/core/entities/entity.js'
import { AppError } from '@/core/errors/app-error.js'
import { Address } from './value-objects/address.js'
import { Cpf } from './value-objects/cpf.js'
import { Email } from './value-objects/email.js'
import { Money } from './value-objects/money.js'

export interface AccountProps {
  name: string
  cpf: Cpf
  email: Email
  address: Address
  hashedPassword: string
  accountNumber: string
  balance: Money
}

export class Account extends Entity<AccountProps> {
  get name() {
    return this.props.name
  }

  get cpf() {
    return this.props.cpf
  }

  get email() {
    return this.props.email
  }

  get address() {
    return this.props.address
  }

  get hashedPassword() {
    return this.props.hashedPassword
  }

  get accountNumber() {
    return this.props.accountNumber
  }

  get balance() {
    return this.props.balance
  }

  private constructor(props: AccountProps, id?: string) {
    super(props, id)
  }

  static create(props: AccountProps, id?: string) {
    if (props.name.trim().length < 3) {
      throw new AppError(
        'accounts.name.invalid',
        'Account holder name must have at least 3 characters.',
      )
    }

    if (!props.accountNumber.trim()) {
      throw new AppError(
        'accounts.account-number.required',
        'Account number is required.',
      )
    }

    if (!props.hashedPassword.trim()) {
      throw new AppError(
        'accounts.password.required',
        'Hashed password is required.',
      )
    }

    return new Account(props, id)
  }

  credit(amount: Money) {
    this.props.balance = this.props.balance.add(amount)
  }

  debit(amount: Money) {
    if (amount.cents > this.balance.cents) {
      throw new AppError('accounts.balance.insufficient', 'Insufficient funds.')
    }

    this.props.balance = this.props.balance.subtract(amount)
  }
}
