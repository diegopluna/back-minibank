import {
  Controller,
  Get,
  Inject,
  NotFoundException,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Session } from '@thallesp/nestjs-better-auth'
import type { AppSession } from '../types.js'
import { GetAccountBalanceUseCase } from '@/domain/bank/application/use-cases/get-account-balance.js'

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('api/accounts')
export class AccountController {
  constructor(
    @Inject('GetAccountBalanceUseCase')
    private readonly getBalance: GetAccountBalanceUseCase,
  ) {}

  @Get('balance')
  @ApiOperation({ summary: 'Consultar saldo da conta do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Saldo retornado com sucesso', schema: { type: 'object', properties: { accountNumber: { type: 'integer' }, balance: { type: 'integer' } }, required: ['accountNumber', 'balance'] } })
  @ApiResponse({ status: 404, description: 'Conta não encontrada' })
  async balance(@Session() session: AppSession) {
    const accountNumber = Number(session.user.username)

    const result = await this.getBalance.execute({
      accountNumber,
      customerId: session.user.id,
    })

    if (result.isLeft()) {
      throw new NotFoundException(result.value.message)
    }

    return result.value
  }
}
