import { randomUUID } from 'node:crypto'
import { Entity } from '../../core/entities/entity'

interface ManagerProps {
  name: string
}

export class Manager extends Entity<ManagerProps> {}
