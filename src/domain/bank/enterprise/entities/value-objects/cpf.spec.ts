import { Cpf } from './cpf.js'

describe('Cpf', () => {
  it('should create a cpf from a valid formatted value', () => {
    const cpf = Cpf.create('529.982.247-25')

    expect(cpf.value).toBe('52998224725')
    expect(cpf.toString()).toBe('529.982.247-25')
  })

  it('should create a cpf from a valid unformatted value', () => {
    const cpf = Cpf.create('52998224725')

    expect(cpf.value).toBe('52998224725')
    expect(cpf.toString()).toBe('529.982.247-25')
  })

  it('should throw when cpf has less than 11 digits', () => {
    expect(() => Cpf.create('1234567890')).toThrow('Invalid CPF')
  })

  it('should throw when cpf has more than 11 digits', () => {
    expect(() => Cpf.create('123456789012')).toThrow('Invalid CPF')
  })

  it('should throw when cpf has repeated digits', () => {
    expect(() => Cpf.create('111.111.111-11')).toThrow('Invalid CPF')
  })

  it('should throw when cpf has invalid check digits', () => {
    expect(() => Cpf.create('529.982.247-24')).toThrow('Invalid CPF')
  })
})
