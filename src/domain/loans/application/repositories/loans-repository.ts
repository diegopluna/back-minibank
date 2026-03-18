import type { Loan } from '../../enterprise/entities/loan.js'

export abstract class LoansRepository {
  abstract create(loan: Loan): Promise<void>
  abstract save(loan: Loan): Promise<void>
  abstract findById(id: string): Promise<Loan | null>
  abstract findPendingByAccountId(accountId: string): Promise<Loan | null>
  abstract findMany(): Promise<Loan[]>
}
