import { AppError } from '@/core/errors/app-error.js'
import { Email } from './email.js'

test('it should normalize an email to lowercase and trimmed text', () => {
  const email = Email.create('  USER@Example.COM ')

  expect(email.value).toEqual('user@example.com')
})

test('it should compare emails by normalized value', () => {
  const firstEmail = Email.create('USER@Example.COM')
  const secondEmail = Email.create('user@example.com')

  expect(firstEmail.equals(secondEmail)).toBe(true)
})

test('it should reject an invalid email', () => {
  expect(() => Email.create('invalid-email')).toThrow(AppError)
  expect(() => Email.create('invalid-email')).toThrow('Email is invalid.')
})
