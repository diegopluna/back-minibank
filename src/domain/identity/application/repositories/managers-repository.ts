import type { Manager } from '../../enterprise/entities/manager.js'

export abstract class ManagersRepository {
  abstract create(manager: Manager): Promise<void>
  abstract findByIdentifier(identifier: string): Promise<Manager | null>
}
