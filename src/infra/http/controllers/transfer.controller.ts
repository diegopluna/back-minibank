import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Post,
  UsePipes,
} from '@nestjs/common'
import { Session } from '@thallesp/nestjs-better-auth'
import { z } from 'zod'
import type { AppSession } from '../types.js'
import { ZodValidationPipe } from '../../pipes/zod-validation-pipe.js'
import { TransferBetweenAccountsUseCase } from '@/domain/bank/application/use-cases/transfer-between-accounts.js'
import { ListAccountTransfersUseCase } from '@/domain/bank/application/use-cases/list-account-transfers.js'
import { InsufficientBalanceError } from '@/domain/bank/application/use-cases/errors/insufficient-balance-error.js'
import { AccountNotFoundError } from '@/domain/bank/application/use-cases/errors/account-not-found-error.js'

const createTransferSchema = z.object({
  toAccountNumber: z.coerce.number().int().positive(),
  amount: z.coerce.number().int().positive(),
})

type CreateTransferBody = z.infer<typeof createTransferSchema>

@Controller('api/transfers')
export class TransferController {
  constructor(
    @Inject('TransferBetweenAccountsUseCase')
    private readonly transfer: TransferBetweenAccountsUseCase,
    @Inject('ListAccountTransfersUseCase')
    private readonly listTransfers: ListAccountTransfersUseCase,
  ) {}

  @Get()
  async list(@Session() session: AppSession) {
    const accountNumber = Number(session.user.username)

    const result = await this.listTransfers.execute({ accountNumber })

    if (result.isLeft()) {
      throw new NotFoundException(result.value.message)
    }

    return result.value
  }

  @Post()
  @UsePipes(new ZodValidationPipe(createTransferSchema))
  async create(
    @Session() session: AppSession,
    @Body() body: CreateTransferBody,
  ) {
    const fromAccountNumber = Number(session.user.username)

    const result = await this.transfer.execute({
      fromAccountNumber,
      toAccountNumber: body.toAccountNumber,
      amount: body.amount,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof AccountNotFoundError) {
        throw new NotFoundException(error.message)
      }
      if (error instanceof InsufficientBalanceError) {
        throw new BadRequestException(error.message)
      }
      throw new BadRequestException(error.message)
    }

    return {
      transferId: result.value.transfer.id.toString(),
      fromBalance: result.value.fromBalance,
      toBalance: result.value.toBalance,
    }
  }
}
