import { PasswordHasher } from '../../src/domain/identity/application/cryptography/password-hasher.js'

export class FakePasswordHasher extends PasswordHasher {
  hash(raw: string): Promise<string> {
    return Promise.resolve(`hashed:${raw}`)
  }

  compare(raw: string, hashed: string): Promise<boolean> {
    return Promise.resolve(hashed === `hashed:${raw}`)
  }
}
