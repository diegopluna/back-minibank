import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export interface AccountProps {
  balance: number
  customerId: UniqueEntityID
  createdAt: Date
  updatedAt?: Date
}

export class Account extends Entity<AccountProps> {
  get customerId() {
    return this.props.customerId
  }

  get balance() {
    return this.props.balance
  }

  get createdAt() {
    return this.props.createdAt
  }

  get updatedAt() {
    return this.props.updatedAt
  }

  private touch() {
    this.props.updatedAt = new Date()
  }

  public credit(value: number) {
    this.props.balance += value
    this.touch()
  }

  public debit(value: number) {
    this.props.balance -= value
    this.touch()
  }

  static create(
    props: Optional<AccountProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const account = new Account(
      {
        ...props,
        createdAt: new Date(),
      },
      id,
    )

    return account
  }
}
