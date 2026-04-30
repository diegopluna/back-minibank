export const CREATE_BANK_ACCOUNT_QUEUE = 'create-bank-account'

export interface CreateBankAccountJobData {
  userId: string
  accountNumber: number
}
