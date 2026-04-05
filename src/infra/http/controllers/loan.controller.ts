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
  UsePipes,
} from '@nestjs/common'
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
  @UsePipes(new ZodValidationPipe(requestLoanSchema))
  async create(
    @Session() session: AppSession,
    @Body() body: RequestLoanBody,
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
  async list(@Query('status') status?: string) {
    const result = await this.listLoans.execute({
      status: status as LoanStatus | undefined,
    })

    if (result.isLeft()) {
      throw new NotFoundException(result.value.message)
    }

    return result.value
  }

  @Patch(':id/review')
  @Roles(['admin'])
  @UsePipes(new ZodValidationPipe(reviewLoanSchema))
  async review(@Param('id') id: string, @Body() body: ReviewLoanBody) {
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
