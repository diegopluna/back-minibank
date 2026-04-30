import { Module } from '@nestjs/common'
import { DatabaseModule } from '../database/database.module.js'
import { PrismaService } from '../database/prisma/prisma.service.js'
import type { TransactionManager } from '@/domain/bank/application/gateways/transaction-manager.js'

import { PrismaAccountsRepository } from '../database/prisma/repositories/prisma-accounts-repository.js'
import { PrismaTransfersRepository } from '../database/prisma/repositories/prisma-transfers-repository.js'
import { PrismaLoanRequestsRepository } from '../database/prisma/repositories/prisma-loan-requests-repository.js'
import { PrismaCustomersRepository } from '../database/prisma/repositories/prisma-customers-repository.js'

import { GetAccountBalanceUseCase } from '@/domain/bank/application/use-cases/get-account-balance.js'
import { TransferBetweenAccountsUseCase } from '@/domain/bank/application/use-cases/transfer-between-accounts.js'
import { ListAccountTransfersUseCase } from '@/domain/bank/application/use-cases/list-account-transfers.js'
import { RequestLoanUseCase } from '@/domain/bank/application/use-cases/request-loan.js'
import { ReviewLoanRequestUseCase } from '@/domain/bank/application/use-cases/review-loan-request.js'
import { ListLoanRequestsUseCase } from '@/domain/bank/application/use-cases/list-loan-requests.js'

import { AccountController } from './controllers/account.controller.js'
import { TransferController } from './controllers/transfer.controller.js'
import { LoanController } from './controllers/loan.controller.js'

@Module({
  imports: [DatabaseModule],
  controllers: [AccountController, TransferController, LoanController],
  providers: [
    {
      provide: 'AccountsRepository',
      useFactory: (prisma: PrismaService) =>
        new PrismaAccountsRepository(prisma),
      inject: [PrismaService],
    },
    {
      provide: 'TransfersRepository',
      useFactory: (prisma: PrismaService) =>
        new PrismaTransfersRepository(prisma),
      inject: [PrismaService],
    },
    {
      provide: 'LoanRequestsRepository',
      useFactory: (prisma: PrismaService) =>
        new PrismaLoanRequestsRepository(prisma),
      inject: [PrismaService],
    },
    {
      provide: 'CustomersRepository',
      useFactory: (prisma: PrismaService) =>
        new PrismaCustomersRepository(prisma),
      inject: [PrismaService],
    },
    {
      provide: 'GetAccountBalanceUseCase',
      useFactory: (accounts: PrismaAccountsRepository) =>
        new GetAccountBalanceUseCase(accounts),
      inject: ['AccountsRepository'],
    },
    {
      provide: 'TransferBetweenAccountsUseCase',
      useFactory: (
        accounts: PrismaAccountsRepository,
        transfers: PrismaTransfersRepository,
        transactionManager: TransactionManager,
      ) =>
        new TransferBetweenAccountsUseCase(
          accounts,
          transfers,
          transactionManager,
        ),
      inject: ['AccountsRepository', 'TransfersRepository', 'TransactionManager'],
    },
    {
      provide: 'ListAccountTransfersUseCase',
      useFactory: (
        accounts: PrismaAccountsRepository,
        transfers: PrismaTransfersRepository,
      ) => new ListAccountTransfersUseCase(accounts, transfers),
      inject: ['AccountsRepository', 'TransfersRepository'],
    },
    {
      provide: 'RequestLoanUseCase',
      useFactory: (
        accounts: PrismaAccountsRepository,
        loans: PrismaLoanRequestsRepository,
      ) => new RequestLoanUseCase(accounts, loans),
      inject: ['AccountsRepository', 'LoanRequestsRepository'],
    },
    {
      provide: 'ReviewLoanRequestUseCase',
      useFactory: (
        loans: PrismaLoanRequestsRepository,
        accounts: PrismaAccountsRepository,
        transactionManager: TransactionManager,
      ) => new ReviewLoanRequestUseCase(loans, accounts, transactionManager),
      inject: ['LoanRequestsRepository', 'AccountsRepository', 'TransactionManager'],
    },
    {
      provide: 'ListLoanRequestsUseCase',
      useFactory: (
        loans: PrismaLoanRequestsRepository,
        accounts: PrismaAccountsRepository,
        customers: PrismaCustomersRepository,
      ) => new ListLoanRequestsUseCase(loans, accounts, customers),
      inject: [
        'LoanRequestsRepository',
        'AccountsRepository',
        'CustomersRepository',
      ],
    },
  ],
})
export class BankModule {}
