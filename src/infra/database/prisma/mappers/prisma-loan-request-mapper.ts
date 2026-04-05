import { UniqueEntityID } from '@/core/entities/unique-entity-id.js'
import {
  LoanRequest,
  LoanStatus,
} from '@/domain/bank/enterprise/entities/loan-request.js'
import {
  BankLoanRequest as PrismaBankLoanRequest,
  Prisma,
} from '@/infra/generated/prisma/client.js'

export class PrismaLoanRequestMapper {
  static toDomain(raw: PrismaBankLoanRequest): LoanRequest {
    return LoanRequest.create(
      {
        accountId: new UniqueEntityID(raw.accountId),
        amount: raw.amount,
        reason: raw.reason,
        status: raw.status as LoanStatus,
        requestedAt: raw.requestedAt,
        reviewedAt: raw.reviewedAt ?? undefined,
      },
      new UniqueEntityID(raw.id),
    )
  }

  static toPrisma(
    loanRequest: LoanRequest,
  ): Prisma.BankLoanRequestUncheckedCreateInput {
    return {
      id: loanRequest.id.toString(),
      accountId: loanRequest.accountId.toString(),
      amount: loanRequest.amount,
      reason: loanRequest.reason,
      status: loanRequest.status,
      requestedAt: loanRequest.requestedAt,
      reviewedAt: loanRequest.reviewedAt ?? null,
    }
  }
}
