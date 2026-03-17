import { AppError } from '@/core/errors/app-error.js'
import { Address } from './address.js'

test('it should create an address with normalized zip code', () => {
  const address = Address.create({
    street: 'Rua das Flores',
    number: '123',
    neighborhood: 'Centro',
    city: 'Recife',
    state: 'PE',
    zipCode: '50000-000',
  })

  expect(address.zipCode).toEqual('50000000')
})

test('it should reject an invalid zip code', () => {
  expect(() =>
    Address.create({
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'Recife',
      state: 'PE',
      zipCode: '5000',
    }),
  ).toThrow(AppError)
})
