import { AppError } from '@/core/errors/app-error.js'
import { ValueObject } from '@/core/entities/value-object.js'

interface MoneyProps {
  cents: number
}

export class Money extends ValueObject<MoneyProps> {
  get cents() {
    return this.props.cents
  }

  private constructor(props: MoneyProps) {
    super(props)
  }

  static create(cents: number) {
    if (!Number.isInteger(cents)) {
      throw new AppError(
        'accounts.money.invalid',
        'Money must be represented in integer cents.',
      )
    }

    return new Money({ cents })
  }

  add(other: Money) {
    return Money.create(this.cents + other.cents)
  }

  subtract(other: Money) {
    return Money.create(this.cents - other.cents)
  }

  toString() {
    return (this.cents / 100).toFixed(2)
  }
}
