import { AppError } from '@/core/errors/app-error.js'
import type { AccountsRepository } from '@/domain/accounts/application/repositories/accounts-repository.js'
import type { PasswordHasher } from '../cryptography/password-hasher.js'
import type { AuthenticatedUser } from '../authorization/ensure-user-role.js'
import type { ManagersRepository } from '../repositories/managers-repository.js'

interface AuthenticateUserUseCaseRequest {
  identifier: string
  password: string
}

interface AuthenticateUserUseCaseResponse {
  user: AuthenticatedUser
}

export class AuthenticateUserUseCase {
  constructor(
    private accountsRepository: AccountsRepository,
    private managersRepository: ManagersRepository,
    private passwordHasher: PasswordHasher,
  ) {}

  async execute({
    identifier,
    password,
  }: AuthenticateUserUseCaseRequest): Promise<AuthenticateUserUseCaseResponse> {
    const manager = await this.managersRepository.findByIdentifier(identifier)

    if (manager) {
      const isCorrectPassword = await this.passwordHasher.compare(
        password,
        manager.hashedPassword,
      )

      if (!isCorrectPassword) {
        throw new AppError('auth.invalid-credentials', 'Invalid credentials.')
      }

      return {
        user: {
          role: 'manager',
          managerId: manager.id,
          identifier: manager.identifier,
        },
      }
    }

    const account =
      await this.accountsRepository.findByAccountNumber(identifier)

    if (!account) {
      throw new AppError('auth.invalid-credentials', 'Invalid credentials.')
    }

    const isCorrectPassword = await this.passwordHasher.compare(
      password,
      account.hashedPassword,
    )

    if (!isCorrectPassword) {
      throw new AppError('auth.invalid-credentials', 'Invalid credentials.')
    }

    return {
      user: {
        role: 'customer',
        accountId: account.id,
        accountNumber: account.accountNumber,
        name: account.name,
      },
    }
  }
}
