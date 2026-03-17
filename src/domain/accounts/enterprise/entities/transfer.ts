import { Entity } from '@/core/entities/entity.js'
import { Money } from './value-objects/money.js'

export interface TransferProps {
  sourceAccountId: string
  destinationAccountId: string
  amount: Money
  createdAt?: Date
}

export class Transfer extends Entity<TransferProps> {
  get sourceAccountId() {
    return this.props.sourceAccountId
  }

  get destinationAccountId() {
    return this.props.destinationAccountId
  }

  get amount() {
    return this.props.amount
  }

  get createdAt() {
    return this.props.createdAt ?? new Date()
  }

  private constructor(props: TransferProps, id?: string) {
    super(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }

  static create(props: TransferProps, id?: string) {
    return new Transfer(props, id)
  }
}
