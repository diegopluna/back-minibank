import { Transfer } from '../../enterprise/entities/transfer'

export interface TransfersRepository {
  create(transfer: Transfer): Promise<void>
}
