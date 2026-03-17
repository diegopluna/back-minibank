import { AppError } from '@/core/errors/app-error.js'
import { ValueObject } from '@/core/entities/value-object.js'

export interface AddressProps {
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
  complement?: string
}

export class Address extends ValueObject<AddressProps> {
  get street() {
    return this.props.street
  }

  get number() {
    return this.props.number
  }

  get neighborhood() {
    return this.props.neighborhood
  }

  get city() {
    return this.props.city
  }

  get state() {
    return this.props.state
  }

  get zipCode() {
    return this.props.zipCode
  }

  get complement() {
    return this.props.complement
  }

  private constructor(props: AddressProps) {
    super(props)
  }

  static create(props: AddressProps) {
    const normalizedZipCode = props.zipCode.replace(/\D/g, '')

    if (
      !props.street.trim() ||
      !props.number.trim() ||
      !props.neighborhood.trim() ||
      !props.city.trim() ||
      !props.state.trim()
    ) {
      throw new AppError(
        'accounts.address.invalid',
        'Address fields are required.',
      )
    }

    if (!/^\d{8}$/.test(normalizedZipCode)) {
      throw new AppError(
        'accounts.address.zip-code.invalid',
        'ZIP code is invalid.',
      )
    }

    return new Address({
      ...props,
      zipCode: normalizedZipCode,
    })
  }
}
