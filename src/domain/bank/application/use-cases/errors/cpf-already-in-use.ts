import { UseCaseError } from '@/core/errors/use-case-error'
import { Cpf } from '@/domain/bank/enterprise/entities/value-objects/cpf'

export class CPFAlreadyInUse extends Error implements UseCaseError {
  constructor(cpf: Cpf) {
    super(`CPF "${cpf.toString()}" is already in use`)
  }
}
