import { AppError } from '@/core/errors/app-error.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'
import { Loan } from './loan.js'

describe('Loan', () => {
  it('should create a pending loan with initial history entry', () => {
    const loan = Loan.create({
      accountId: 'account-1',
      amount: Money.create(100000),
      reason: 'Capital de giro',
    })

    expect(loan.status).toBe('pending')
    expect(loan.amount.cents).toBe(100000)
    expect(loan.history).toHaveLength(1)
    expect(loan.history[0]?.type).toBe('requested')
  })

  it('should reject non-positive amounts', () => {
    expect(() =>
      Loan.create({
        accountId: 'account-1',
        amount: Money.create(0),
        reason: 'Capital de giro',
      }),
    ).toThrow(AppError)

    expect(() =>
      Loan.create({
        accountId: 'account-1',
        amount: Money.create(0),
        reason: 'Capital de giro',
      }),
    ).toThrow('Loan amount must be greater than zero.')
  })

  it('should reject blank reasons', () => {
    expect(() =>
      Loan.create({
        accountId: 'account-1',
        amount: Money.create(100000),
        reason: '   ',
      }),
    ).toThrow(AppError)

    expect(() =>
      Loan.create({
        accountId: 'account-1',
        amount: Money.create(100000),
        reason: '   ',
      }),
    ).toThrow('Loan reason is required.')
  })
})
