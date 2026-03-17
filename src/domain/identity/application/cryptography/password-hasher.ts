export abstract class PasswordHasher {
  abstract hash(raw: string): Promise<string>
  abstract compare(raw: string, hashed: string): Promise<boolean>
}
