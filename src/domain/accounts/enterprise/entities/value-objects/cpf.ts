import { AppError } from '@/core/errors/app-error.js'
import { ValueObject } from '@/core/entities/value-object.js'

interface CpfProps {
  value: string
}

export class Cpf extends ValueObject<CpfProps> {
  get value() {
    return this.props.value
  }

  private constructor(props: CpfProps) {
    super(props)
  }

  static create(rawCpf: string) {
    const normalizedCpf = rawCpf.replace(/\D/g, '')

    if (!this.isValid(normalizedCpf)) {
      throw new AppError('accounts.cpf.invalid', 'CPF is invalid.')
    }

    return new Cpf({ value: normalizedCpf })
  }

  private static isValid(cpf: string) {
    if (!/^\d{11}$/.test(cpf)) {
      return false
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
      return false
    }

    const digits = cpf.split('').map(Number)

    const firstCheckDigit = this.calculateCheckDigit(digits, 10)
    const secondCheckDigit = this.calculateCheckDigit(digits, 11)

    return firstCheckDigit === digits[9] && secondCheckDigit === digits[10]
  }

  private static calculateCheckDigit(digits: number[], factor: number) {
    const total = digits
      .slice(0, factor - 1)
      .reduce((sum, digit, index) => sum + digit * (factor - index), 0)

    const remainder = (total * 10) % 11

    return remainder === 10 ? 0 : remainder
  }
}
