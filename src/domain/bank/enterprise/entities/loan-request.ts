import { Entity } from '@/core/entities/entity.js'
import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import { Optional } from '@/core/types/optional.js'

export type LoanStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface LoanRequestProps {
  accountId: UniqueEntityID
  amount: number
  reason: string
  status: LoanStatus
  requestedAt: Date
  reviewedAt?: Date
}

export class LoanRequest extends Entity<LoanRequestProps> {
  get accountId() {
    return this.props.accountId
  }

  get status() {
    return this.props.status
  }

  get reason() {
    return this.props.reason
  }

  get requestedAt() {
    return this.props.requestedAt
  }

  get reviewedAt() {
    return this.props.reviewedAt
  }

  get amount() {
    return this.props.amount
  }

  approve() {
    if (this.props.status !== 'PENDING') throw new Error('Already reviewed')
    this.props.status = 'APPROVED'
    this.props.reviewedAt = new Date()
  }

  reject() {
    if (this.props.status !== 'PENDING') throw new Error('Already reviewed')
    this.props.status = 'REJECTED'
    this.props.reviewedAt = new Date()
  }

  static create(
    props: Optional<LoanRequestProps, 'status' | 'requestedAt'>,
    id?: UniqueEntityID,
  ) {
    return new LoanRequest(
      {
        ...props,
        status: props.status ?? 'PENDING',
        requestedAt: props.requestedAt ?? new Date(),
      },
      id,
    )
  }
}
