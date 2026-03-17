import { AppError } from '@/core/errors/app-error.js'
import { Cpf } from './cpf.js'

test('it should create a normalized cpf from a valid formatted string', () => {
  const cpf = Cpf.create('529.982.247-25')

  expect(cpf.value).toEqual('52998224725')
})

test('it should compare cpfs by normalized value', () => {
  const firstCpf = Cpf.create('529.982.247-25')
  const secondCpf = Cpf.create('52998224725')

  expect(firstCpf.equals(secondCpf)).toBe(true)
})

test('it should reject an invalid cpf', () => {
  expect(() => Cpf.create('111.111.111-11')).toThrow(AppError)
  expect(() => Cpf.create('111.111.111-11')).toThrow('CPF is invalid.')
})
