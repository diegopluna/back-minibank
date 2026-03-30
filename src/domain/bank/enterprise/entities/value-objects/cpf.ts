export class Cpf {
  public value: string

  private constructor(value: string) {
    this.value = value
  }

  private static isValid(normalized: string) {
    if (normalized.length !== 11) {
      return false
    }

    if (/^(\d)\1{10}$/.test(normalized)) {
      return false
    }

    const digits = normalized.split('').map(Number)

    const calculateCheckDigit = (sliceLength: number) => {
      const sum = digits
        .slice(0, sliceLength)
        .reduce(
          (acc, digit, index) => acc + digit * (sliceLength + 1 - index),
          0,
        )

      const remainder = (sum * 10) % 11
      return remainder === 10 ? 0 : remainder
    }

    const firstCheckDigit = calculateCheckDigit(9)
    const secondCheckDigit = calculateCheckDigit(10)

    return firstCheckDigit === digits[9] && secondCheckDigit === digits[10]
  }

  static create(raw: string) {
    const normalized = raw.replace(/\D/g, '')

    if (!Cpf.isValid(normalized)) {
      throw new Error('Invalid CPF')
    }

    return new Cpf(normalized)
  }

  toString() {
    return this.value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  }
}
