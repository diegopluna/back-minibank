import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Cpf } from './value-objects/cpf'
import { Email } from './value-objects/email'
import { Optional } from '@/core/types/optional'

interface CustomerProps {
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
