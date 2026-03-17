import { Entity } from '@/core/entities/entity.js'
import { AppError } from '@/core/errors/app-error.js'

export interface ManagerProps {
  identifier: string
  hashedPassword: string
  createdAt?: Date
}

export class Manager extends Entity<ManagerProps> {
  get identifier() {
    return this.props.identifier
  }

  get hashedPassword() {
    return this.props.hashedPassword
  }

  get createdAt() {
    return this.props.createdAt ?? new Date()
  }

  private constructor(props: ManagerProps, id?: string) {
    super(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }

  static create(props: ManagerProps, id?: string): Manager {
    if (!props.identifier.trim()) {
      throw new AppError(
        'manager.identifier.required',
        'Manager identifier is required.',
      )
    }

    if (!props.hashedPassword.trim()) {
      throw new AppError(
        'manager.password.required',
        'Manager password hash is required.',
      )
    }

    return new Manager(props, id)
  }
}
