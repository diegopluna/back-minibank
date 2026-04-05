import {
  Controller,
  Get,
  Inject,
  NotFoundException,
} from '@nestjs/common'
import { Session } from '@thallesp/nestjs-better-auth'
import type { AppSession } from '../types.js'
import { GetAccountBalanceUseCase } from '@/domain/bank/application/use-cases/get-account-balance.js'

@Controller('api/accounts')
export class AccountController {
  constructor(
    @Inject('GetAccountBalanceUseCase')
    private readonly getBalance: GetAccountBalanceUseCase,
  ) {}

  @Get('balance')
  async balance(@Session() session: AppSession) {
    const accountNumber = Number(session.user.username)

    const result = await this.getBalance.execute({ accountNumber })

    if (result.isLeft()) {
      throw new NotFoundException(result.value.message)
    }

    return result.value
  }
}
