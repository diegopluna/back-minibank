export interface Loan {
  id: string
  accountId: string
  status: 'pending' | 'approved' | 'rejected'
}
