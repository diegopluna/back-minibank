import { Entity } from '@/core/entities/entity.js'
import { Money } from './value-objects/money.js'

export interface StatementEntryCounterpart {
  accountId: string
  accountNumber: string
  name: string
}

export interface StatementEntryProps {
  accountId: string
  type:
    | 'opening-bonus'
    | 'transfer-sent'
    | 'transfer-received'
    | 'loan-disbursed'
  amount: Money
  referenceId?: string
  counterpart?: StatementEntryCounterpart
  createdAt?: Date
}

export class StatementEntry extends Entity<StatementEntryProps> {
  get accountId() {
    return this.props.accountId
  }

  get type() {
    return this.props.type
  }

  get amount() {
    return this.props.amount
  }

  get referenceId() {
    return this.props.referenceId
  }

  get counterpart() {
    return this.props.counterpart
  }

  get createdAt() {
    return this.props.createdAt ?? new Date()
  }

  private constructor(props: StatementEntryProps, id?: string) {
    super(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }

  static create(props: StatementEntryProps, id?: string) {
    return new StatementEntry(props, id)
  }
}
