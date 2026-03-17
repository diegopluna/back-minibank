import { AppError } from '@/core/errors/app-error.js'
import { Money } from './money.js'

test('it should create money from integer cents', () => {
  const money = Money.create(1250)

  expect(money.cents).toEqual(1250)
  expect(money.toString()).toEqual('12.50')
})

test('it should support adding and subtracting money values', () => {
  const currentBalance = Money.create(5000)
  const transfer = Money.create(1350)

  expect(currentBalance.add(transfer).cents).toEqual(6350)
  expect(currentBalance.subtract(transfer).cents).toEqual(3650)
})

test('it should compare money by cents', () => {
  const firstAmount = Money.create(5000)
  const secondAmount = Money.create(5000)

  expect(firstAmount.equals(secondAmount)).toBe(true)
})

test('it should reject non-integer cents', () => {
  expect(() => Money.create(10.5)).toThrow(AppError)
  expect(() => Money.create(10.5)).toThrow(
    'Money must be represented in integer cents.',
  )
})
