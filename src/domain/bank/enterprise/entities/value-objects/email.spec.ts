import { Email } from './email.js'

describe('Email', () => {
  it('should create an email from a valid value', () => {
    const email = Email.create('john.doe@example.com')

    expect(email.value).toBe('john.doe@example.com')
    expect(email.toString()).toBe('john.doe@example.com')
  })

  it('should normalize uppercase letters and surrounding spaces', () => {
    const email = Email.create('  John.Doe+banking@Example.COM  ')

    expect(email.value).toBe('john.doe+banking@example.com')
    expect(email.toString()).toBe('john.doe+banking@example.com')
  })

  it('should throw when email does not contain @', () => {
    expect(() => Email.create('john.doe.example.com')).toThrow('Invalid email')
  })

  it('should throw when email contains more than one @', () => {
    expect(() => Email.create('john@doe@example.com')).toThrow('Invalid email')
  })

  it('should throw when local part is empty', () => {
    expect(() => Email.create('@example.com')).toThrow('Invalid email')
  })

  it('should throw when domain is empty', () => {
    expect(() => Email.create('john.doe@')).toThrow('Invalid email')
  })

  it('should throw when local part contains consecutive dots', () => {
    expect(() => Email.create('john..doe@example.com')).toThrow('Invalid email')
  })

  it('should throw when domain contains consecutive dots', () => {
    expect(() => Email.create('john.doe@example..com')).toThrow('Invalid email')
  })
})
