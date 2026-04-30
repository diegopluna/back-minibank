import { Module } from '@nestjs/common'
import { PrismaService } from './prisma/prisma.service.js'
import { PrismaTransactionManager } from './prisma/prisma-transaction-manager.js'

@Module({
  providers: [
    PrismaService,
    {
      provide: 'TransactionManager',
      useFactory: (prisma: PrismaService) =>
        new PrismaTransactionManager(prisma),
      inject: [PrismaService],
    },
  ],
  exports: [PrismaService, 'TransactionManager'],
})
export class DatabaseModule {}
