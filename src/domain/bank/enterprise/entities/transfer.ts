import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Optional } from '@/core/types/optional'

export interface TransferProps {
  fromAccountId: UniqueEntityID
  toAccountId: UniqueEntityID
  amount: number
  createdAt: Date
}

export class Transfer extends Entity<TransferProps> {
  get fromAccountId() {
    return this.props.fromAccountId
  }

  get toAccountId() {
    return this.props.toAccountId
  }

  get amount() {
    return this.props.amount
  }

  get createdAt() {
    return this.props.createdAt
  }

  static create(
    props: Optional<TransferProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    return new Transfer(
      { ...props, createdAt: props.createdAt ?? new Date() },
      id,
    )
  }
}
