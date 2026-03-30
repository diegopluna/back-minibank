export class Email {
  public value: string

  private constructor(value: string) {
    this.value = value
  }

  private static isValid(normalized: string) {
    if (!normalized || normalized.includes(' ')) {
      return false
    }

    const parts = normalized.split('@')

    if (parts.length !== 2) {
      return false
    }

    const [localPart, domain] = parts

    if (!localPart || !domain) {
      return false
    }

    if (
      localPart.startsWith('.') ||
      localPart.endsWith('.') ||
      localPart.includes('..')
    ) {
      return false
    }

    if (
      !domain.includes('.') ||
      domain.startsWith('.') ||
      domain.endsWith('.') ||
      domain.includes('..')
    ) {
      return false
    }

    const labels = domain.split('.')

    if (
      labels.some(
        (label) => !label || label.startsWith('-') || label.endsWith('-'),
      )
    ) {
      return false
    }

    return true
  }

  static create(raw: string) {
    const normalized = raw.trim().toLowerCase()

    if (!Email.isValid(normalized)) {
      throw new Error('Invalid email')
    }

    return new Email(normalized)
  }

  toString() {
    return this.value
  }
}
