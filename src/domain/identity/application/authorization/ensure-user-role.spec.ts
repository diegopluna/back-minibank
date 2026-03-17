import { AppError } from '@/core/errors/app-error.js'
import { ensureUserRole, type AuthenticatedUser } from './ensure-user-role.js'

describe('Ensure user role', () => {
  it('should allow the expected role', () => {
    const manager: AuthenticatedUser = {
      role: 'manager',
      managerId: 'manager-1',
      identifier: 'gerencia',
    }

    expect(() => ensureUserRole(manager, 'manager')).not.toThrow()
  })

  it('should reject a different role', () => {
    const customer: AuthenticatedUser = {
      role: 'customer',
      accountId: 'account-1',
      accountNumber: '100000',
      name: 'Maria Silva',
    }

    expect(() => ensureUserRole(customer, 'manager')).toThrow(AppError)
    expect(() => ensureUserRole(customer, 'manager')).toThrow(
      'User is not allowed to perform this action.',
    )
  })
})
