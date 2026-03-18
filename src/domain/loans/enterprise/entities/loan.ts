import { Entity } from '@/core/entities/entity.js'
import { AppError } from '@/core/errors/app-error.js'
import { Money } from '@/domain/accounts/enterprise/entities/value-objects/money.js'

export interface LoanHistoryEntry {
  type: 'requested' | 'approved' | 'rejected'
  description: string
  actor?: {
    role: 'manager'
    id: string
    identifier: string
  }
  createdAt: Date
}

export interface LoanProps {
  accountId: string
  amount: Money
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  history: LoanHistoryEntry[]
  createdAt?: Date
}

export class Loan extends Entity<LoanProps> {
  get accountId() {
    return this.props.accountId
  }

  get amount() {
    return this.props.amount
  }

  get reason() {
    return this.props.reason
  }

  get status() {
    return this.props.status
  }

  get history() {
    return this.props.history
  }

  get createdAt() {
    return this.props.createdAt ?? new Date()
  }

  private constructor(props: LoanProps, id?: string) {
    super(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    )
  }

  static create(
    props: Omit<LoanProps, 'status' | 'history'> &
      Partial<Pick<LoanProps, 'status' | 'history'>>,
    id?: string,
  ) {
    if (props.amount.cents <= 0) {
      throw new AppError(
        'loans.amount.invalid',
        'Loan amount must be greater than zero.',
      )
    }

    if (!props.reason.trim()) {
      throw new AppError('loans.reason.required', 'Loan reason is required.')
    }

    const createdAt = props.createdAt ?? new Date()

    return new Loan(
      {
        ...props,
        status: props.status ?? 'pending',
        history: props.history ?? [
          {
            type: 'requested',
            description: 'Loan request created.',
            createdAt,
          },
        ],
        createdAt,
      },
      id,
    )
  }

  approve(actor: { id: string; identifier: string }, approvedAt = new Date()) {
    if (this.status !== 'pending') {
      throw new AppError(
        'loans.decision.already-taken',
        'Loan decision cannot be changed.',
      )
    }

    this.props.status = 'approved'
    this.props.history.push({
      type: 'approved',
      description: 'Loan approved.',
      actor: {
        role: 'manager',
        id: actor.id,
        identifier: actor.identifier,
      },
      createdAt: approvedAt,
    })
  }

  reject(
    actor: { id: string; identifier: string },
    reason: string,
    rejectedAt = new Date(),
  ) {
    if (this.status !== 'pending') {
      throw new AppError(
        'loans.decision.already-taken',
        'Loan decision cannot be changed.',
      )
    }

    if (!reason.trim()) {
      throw new AppError(
        'loans.rejection.reason.required',
        'Rejection reason is required.',
      )
    }

    this.props.status = 'rejected'
    this.props.history.push({
      type: 'rejected',
      description: `Loan rejected: ${reason.trim()}`,
      actor: {
        role: 'manager',
        id: actor.id,
        identifier: actor.identifier,
      },
      createdAt: rejectedAt,
    })
  }
}
