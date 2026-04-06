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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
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

@ApiTags('Transfers')
@ApiBearerAuth()
@Controller('api/transfers')
export class TransferController {
  constructor(
    @Inject('TransferBetweenAccountsUseCase')
    private readonly transfer: TransferBetweenAccountsUseCase,
    @Inject('ListAccountTransfersUseCase')
    private readonly listTransfers: ListAccountTransfersUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar transferências enviadas e recebidas' })
  @ApiResponse({ status: 200, description: 'Lista de transferências', schema: { type: 'object', required: ['transfers'], properties: { transfers: { type: 'array', items: { type: 'object', required: ['transferId', 'direction', 'otherAccountNumber', 'amount', 'occurredAt'], properties: { transferId: { type: 'string' }, direction: { type: 'string', enum: ['SENT', 'RECEIVED'] }, otherAccountNumber: { type: 'integer' }, amount: { type: 'integer' }, occurredAt: { type: 'string', format: 'date-time' } } } } } } })
  @ApiResponse({ status: 404, description: 'Conta não encontrada' })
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
  @ApiOperation({ summary: 'Realizar transferência para outra conta MiniBank' })
  @ApiBody({ schema: { type: 'object', required: ['toAccountNumber', 'amount'], properties: { toAccountNumber: { type: 'integer', example: 2, description: 'Número da conta destino' }, amount: { type: 'integer', example: 1000, description: 'Valor em centavos' } } } })
  @ApiResponse({ status: 201, description: 'Transferência realizada com sucesso', schema: { type: 'object', required: ['transferId', 'fromBalance', 'toBalance'], properties: { transferId: { type: 'string' }, fromBalance: { type: 'integer' }, toBalance: { type: 'integer' } } } })
  @ApiResponse({ status: 400, description: 'Saldo insuficiente ou valor inválido' })
  @ApiResponse({ status: 404, description: 'Conta destino não encontrada' })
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
