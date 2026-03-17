import { AppError } from '@/core/errors/app-error.js'

export type AuthenticatedUser =
  | {
      role: 'customer'
      accountId: string
      accountNumber: string
      name: string
    }
  | {
      role: 'manager'
      managerId: string
      identifier: string
    }

export function ensureUserRole<Role extends AuthenticatedUser['role']>(
  user: AuthenticatedUser,
  expectedRole: Role,
): asserts user is Extract<AuthenticatedUser, { role: Role }> {
  if (user.role !== expectedRole) {
    throw new AppError(
      'auth.forbidden',
      'User is not allowed to perform this action.',
    )
  }
}
