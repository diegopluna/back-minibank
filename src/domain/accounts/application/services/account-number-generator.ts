export abstract class AccountNumberGenerator {
  abstract next(): Promise<string>
}
