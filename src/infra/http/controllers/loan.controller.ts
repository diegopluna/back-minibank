import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Roles, Session } from '@thallesp/nestjs-better-auth'
import { z } from 'zod'
import type { AppSession } from '../types.js'
import { ZodValidationPipe } from '../../pipes/zod-validation-pipe.js'
import { RequestLoanUseCase } from '@/domain/bank/application/use-cases/request-loan.js'
import { ListLoanRequestsUseCase } from '@/domain/bank/application/use-cases/list-loan-requests.js'
import { ReviewLoanRequestUseCase } from '@/domain/bank/application/use-cases/review-loan-request.js'
import { LoanRequestNotFoundError } from '@/domain/bank/application/use-cases/errors/loan-request-not-found-error.js'
import { LoanRequestAlreadyReviewedError } from '@/domain/bank/application/use-cases/errors/loan-request-already-reviewed-error.js'
import { AccountNotFoundError } from '@/domain/bank/application/use-cases/errors/account-not-found-error.js'
import type { LoanStatus } from '@/domain/bank/enterprise/entities/loan-request.js'

const requestLoanSchema = z.object({
  amount: z.coerce.number().int().positive(),
  reason: z.string().min(1),
})

type RequestLoanBody = z.infer<typeof requestLoanSchema>

const reviewLoanSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
})

type ReviewLoanBody = z.infer<typeof reviewLoanSchema>

@ApiTags('Loans')
@ApiBearerAuth()
@Controller('api/loans')
export class LoanController {
  constructor(
    @Inject('RequestLoanUseCase')
    private readonly requestLoan: RequestLoanUseCase,
    @Inject('ListLoanRequestsUseCase')
    private readonly listLoans: ListLoanRequestsUseCase,
    @Inject('ReviewLoanRequestUseCase')
    private readonly reviewLoan: ReviewLoanRequestUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Solicitar empréstimo' })
  @ApiBody({ schema: { type: 'object', required: ['amount', 'reason'], properties: { amount: { type: 'integer', example: 50000, description: 'Valor em centavos' }, reason: { type: 'string', example: 'Reforma da casa', description: 'Motivo do empréstimo' } } } })
  @ApiResponse({ status: 201, description: 'Empréstimo solicitado com sucesso', schema: { type: 'object', required: ['id', 'amount', 'reason', 'status', 'requestedAt'], properties: { id: { type: 'string' }, amount: { type: 'integer' }, reason: { type: 'string' }, status: { type: 'string' }, requestedAt: { type: 'string', format: 'date-time' } } } })
  @ApiResponse({ status: 400, description: 'Valor ou motivo inválido' })
  @ApiResponse({ status: 404, description: 'Conta não encontrada' })
  async create(
    @Session() session: AppSession,
    @Body(new ZodValidationPipe(requestLoanSchema)) body: RequestLoanBody,
  ) {
    const accountNumber = Number(session.user.username)

    const result = await this.requestLoan.execute({
      accountNumber,
      amount: body.amount,
      reason: body.reason,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof AccountNotFoundError) {
        throw new NotFoundException(error.message)
      }
      throw new BadRequestException(error.message)
    }

    const loan = result.value.loanRequest
    return {
      id: loan.id.toString(),
      amount: loan.amount,
      reason: loan.reason,
      status: loan.status,
      requestedAt: loan.requestedAt,
    }
  }

  @Get()
  @Roles(['admin'])
  @ApiOperation({ summary: 'Listar todas as solicitações de empréstimo (gerente)' })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING', 'APPROVED', 'REJECTED'], description: 'Filtrar por status' })
  @ApiResponse({ status: 200, description: 'Lista de solicitações de empréstimo', schema: { type: 'array', items: { type: 'object', required: ['id', 'accountNumber', 'customerName', 'amount', 'reason', 'status', 'requestedAt'], properties: { id: { type: 'string' }, accountNumber: { type: 'integer' }, customerName: { type: 'string' }, amount: { type: 'integer' }, reason: { type: 'string' }, status: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] }, requestedAt: { type: 'string', format: 'date-time' } } } } })
  @ApiResponse({ status: 403, description: 'Acesso restrito a gerentes' })
  async list(@Query('status') status?: string) {
    const result = await this.listLoans.execute({
      status: status as LoanStatus | undefined,
    })

    if (result.isLeft()) {
      throw new NotFoundException(result.value.message)
    }

    return result.value.loans.map((loan) => ({
      id: loan.loanRequestId,
      accountNumber: loan.accountNumber,
      customerName: loan.customerName,
      amount: loan.amount,
      reason: loan.reason,
      status: loan.status,
      requestedAt: loan.requestedAt,
    }))
  }

  @Patch(':id/review')
  @Roles(['admin'])
  @ApiOperation({ summary: 'Aprovar ou recusar solicitação de empréstimo (gerente)' })
  @ApiParam({ name: 'id', description: 'ID da solicitação de empréstimo' })
  @ApiBody({ schema: { type: 'object', required: ['decision'], properties: { decision: { type: 'string', enum: ['APPROVE', 'REJECT'], description: 'Decisão do gerente' } } } })
  @ApiResponse({ status: 200, description: 'Empréstimo revisado com sucesso', schema: { type: 'object', required: ['id', 'status', 'newBalance'], properties: { id: { type: 'string' }, status: { type: 'string' }, newBalance: { type: 'integer' } } } })
  @ApiResponse({ status: 404, description: 'Solicitação não encontrada' })
  @ApiResponse({ status: 409, description: 'Solicitação já foi revisada' })
  async review(@Param('id') id: string, @Body(new ZodValidationPipe(reviewLoanSchema)) body: ReviewLoanBody) {
    const result = await this.reviewLoan.execute({
      loanRequestId: id,
      decision: body.decision,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof LoanRequestNotFoundError) {
        throw new NotFoundException(error.message)
      }
      if (error instanceof LoanRequestAlreadyReviewedError) {
        throw new ConflictException(error.message)
      }
      throw new NotFoundException(error.message)
    }

    return {
      id: result.value.loanRequest.id.toString(),
      status: result.value.loanRequest.status,
      newBalance: result.value.newBalance,
    }
  }
}
