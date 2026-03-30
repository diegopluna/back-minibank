import { randomUUID } from 'node:crypto'
import { Entity } from '../../core/entities/entity'

interface CustomerProps {
  name: string
}

export class Customer extends Entity<CustomerProps> {}
