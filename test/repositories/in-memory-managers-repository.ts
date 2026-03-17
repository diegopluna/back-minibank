import { ManagersRepository } from '@/domain/identity/application/repositories/managers-repository.js'
import type { Manager } from '@/domain/identity/enterprise/entities/manager.js'

export class InMemoryManagersRepository extends ManagersRepository {
  public items: Manager[] = []

  create(manager: Manager): Promise<void> {
    this.items.push(manager)
    return Promise.resolve()
  }

  findByIdentifier(identifier: string): Promise<Manager | null> {
    const manager = this.items.find((item) => item.identifier === identifier)
    return Promise.resolve(manager ?? null)
  }
}
