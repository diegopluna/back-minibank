import { UseCaseError } from '@/core/errors/use-case-error.js'
import { Cpf } from '@/domain/bank/enterprise/entities/value-objects/cpf.js'

export class CPFAlreadyInUse extends Error implements UseCaseError {
  constructor(cpf: Cpf) {
    super(`CPF "${cpf.toString()}" is already in use`)
  }
}
