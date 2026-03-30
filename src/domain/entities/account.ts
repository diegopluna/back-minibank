import { randomUUID } from 'node:crypto'
import { Entity } from '../../core/entities/entity'

interface AccountProps {
  balance: number
  customerId: string
}

export class Account extends Entity<AccountProps> {
  get balance() {
    return this.props.balance
  }
}
