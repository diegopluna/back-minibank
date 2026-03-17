import { AccountNumberGenerator } from '../../src/domain/accounts/application/services/account-number-generator.js'

export class FakeAccountNumberGenerator extends AccountNumberGenerator {
  private current = 100000

  next(): Promise<string> {
    const accountNumber = this.current.toString()
    this.current += 1
    return Promise.resolve(accountNumber)
  }
}
