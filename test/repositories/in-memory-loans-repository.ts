import { LoansRepository } from '../../src/domain/loans/application/repositories/loans-repository.js'
import type { Loan } from '../../src/domain/loans/enterprise/entities/loan.js'

export class InMemoryLoansRepository extends LoansRepository {
  public items: Loan[] = []

  create(loan: Loan): Promise<void> {
    this.items.push(loan)
    return Promise.resolve()
  }

  save(loan: Loan): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === loan.id)

    if (itemIndex >= 0) {
      this.items[itemIndex] = loan
    }

    return Promise.resolve()
  }

  findById(id: string): Promise<Loan | null> {
    const loan = this.items.find((item) => item.id === id)
    return Promise.resolve(loan ?? null)
  }

  findPendingByAccountId(accountId: string): Promise<Loan | null> {
    const loan = this.items.find(
      (item) => item.accountId === accountId && item.status === 'pending',
    )

    return Promise.resolve(loan ?? null)
  }

  findMany(): Promise<Loan[]> {
    return Promise.resolve([...this.items])
  }
}
