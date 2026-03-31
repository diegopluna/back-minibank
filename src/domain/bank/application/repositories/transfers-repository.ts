import { Transfer } from '../../enterprise/entities/transfer.js'

export interface TransfersRepository {
  create(transfer: Transfer): Promise<void>
  findManyByAccountId(accountId: string): Promise<Transfer[]>
}
