import { AppError } from '@/core/errors/app-error.js'
import { ValueObject } from '@/core/entities/value-object.js'

interface EmailProps {
  value: string
}

const EMAIL_REGEX =
  /^(?!\.)(?!.*\.\.)([a-z0-9_'+.-]*)[a-z0-9_'+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i

export class Email extends ValueObject<EmailProps> {
  get value() {
    return this.props.value
  }

  private constructor(props: EmailProps) {
    super(props)
  }

  static create(rawEmail: string) {
    const normalizedEmail = rawEmail.trim().toLowerCase()

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      throw new AppError('accounts.email.invalid', 'Email is invalid.')
    }

    return new Email({ value: normalizedEmail })
  }
}
