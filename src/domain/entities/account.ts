import { Entity } from '../../core/entities/entity'
import { UniqueEntityID } from '../../core/entities/unique-entity-id'
import { Optional } from '../../core/types/optional'

interface AccountProps {
  balance: number
  customerId: string
  createdAt: Date
  updatedAt?: Date
}

export class Account extends Entity<AccountProps> {
  get balance() {
    return this.props.balance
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
