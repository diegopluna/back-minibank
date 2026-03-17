import type { PasswordHasher } from '../cryptography/password-hasher.js'
import type { ManagersRepository } from '../repositories/managers-repository.js'
import { Manager } from '../../enterprise/entities/manager.js'

export class BootstrapAdminManagerUseCase {
  static readonly IDENTIFIER = 'gerencia'
  static readonly DEFAULT_PASSWORD = 'minibankmanager'

  constructor(
    private managersRepository: ManagersRepository,
    private passwordHasher: PasswordHasher,
  ) {}

  async execute(): Promise<Manager> {
    const existingManager = await this.managersRepository.findByIdentifier(
      BootstrapAdminManagerUseCase.IDENTIFIER,
    )

    if (existingManager) {
      return existingManager
    }

    const manager = Manager.create({
      identifier: BootstrapAdminManagerUseCase.IDENTIFIER,
      hashedPassword: await this.passwordHasher.hash(
        BootstrapAdminManagerUseCase.DEFAULT_PASSWORD,
      ),
    })

    await this.managersRepository.create(manager)

    return manager
  }
}
