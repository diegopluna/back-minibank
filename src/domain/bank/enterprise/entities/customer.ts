import { Entity } from '@/core/entities/entity.js'
import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { Cpf } from './value-objects/cpf.js'
import { Email } from './value-objects/email.js'
import { Optional } from '@/core/types/optional.js'

export interface CustomerProps {
  name: string
  cpf: Cpf
  address: string
  email: Email
  createdAt: Date
  updatedAt?: Date
}

export class Customer extends Entity<CustomerProps> {
  get cpf() {
    return this.props.cpf
  }

  get name() {
    return this.props.name
  }

  get email() {
    return this.props.email
  }

  get address() {
    return this.props.address
  }

  static create(
    props: Optional<CustomerProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    return new Customer(
      { ...props, createdAt: props.createdAt ?? new Date() },
      id,
    )
  }
}
