import { AppError } from '@/core/errors/app-error.js'
import { Address } from './value-objects/address.js'
import { Cpf } from './value-objects/cpf.js'
import { Email } from './value-objects/email.js'
import { Money } from './value-objects/money.js'
import { Account } from './account.js'

test('it should create an account with cpf, email and balance as value objects', () => {
  const account = Account.create({
    name: 'Maria Silva',
    cpf: Cpf.create('529.982.247-25'),
    email: Email.create('maria@example.com'),
    address: Address.create({
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'Recife',
      state: 'PE',
      zipCode: '50000000',
    }),
    hashedPassword: 'hashed:secret123',
    accountNumber: '100000',
    balance: Money.create(5000),
  })

  expect(account.name).toEqual('Maria Silva')
  expect(account.cpf.value).toEqual('52998224725')
  expect(account.email.value).toEqual('maria@example.com')
  expect(account.balance.cents).toEqual(5000)
})

test('it should reject an account with a short name', () => {
  expect(() =>
    Account.create({
      name: 'Al',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(5000),
    }),
  ).toThrow(AppError)

  expect(() =>
    Account.create({
      name: 'Al',
      cpf: Cpf.create('529.982.247-25'),
      email: Email.create('maria@example.com'),
      address: Address.create({
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'Recife',
        state: 'PE',
        zipCode: '50000000',
      }),
      hashedPassword: 'hashed:secret123',
      accountNumber: '100000',
      balance: Money.create(5000),
    }),
  ).toThrow('Account holder name must have at least 3 characters.')
})

test('it should credit and debit the account balance', () => {
  const account = Account.create({
    name: 'Maria Silva',
    cpf: Cpf.create('529.982.247-25'),
    email: Email.create('maria@example.com'),
    address: Address.create({
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'Recife',
      state: 'PE',
      zipCode: '50000000',
    }),
    hashedPassword: 'hashed:secret123',
    accountNumber: '100000',
    balance: Money.create(5000),
  })

  account.credit(Money.create(2500))
  account.debit(Money.create(1000))

  expect(account.balance.cents).toEqual(6500)
})

test('it should not allow debiting more than the current balance', () => {
  const account = Account.create({
    name: 'Maria Silva',
    cpf: Cpf.create('529.982.247-25'),
    email: Email.create('maria@example.com'),
    address: Address.create({
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'Recife',
      state: 'PE',
      zipCode: '50000000',
    }),
    hashedPassword: 'hashed:secret123',
    accountNumber: '100000',
    balance: Money.create(5000),
  })

  expect(() => account.debit(Money.create(5001))).toThrow(AppError)
  expect(() => account.debit(Money.create(5001))).toThrow('Insufficient funds.')
})
