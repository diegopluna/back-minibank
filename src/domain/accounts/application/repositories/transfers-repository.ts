import type { Transfer } from '../../enterprise/entities/transfer.js'

export abstract class TransfersRepository {
  abstract create(transfer: Transfer): Promise<void>
  abstract findById(id: string): Promise<Transfer | null>
}
