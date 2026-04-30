import { betterAuth } from 'better-auth'
import { prismaAdapter } from '@better-auth/prisma-adapter'
import { admin, bearer, username, openAPI } from 'better-auth/plugins'
import { Queue } from 'bullmq'
import { PrismaService } from '../database/prisma/prisma.service.js'
import { buildBankCustomerDatabaseHooks } from '../http/hooks/sign-up-hook.js'
import {
  CREATE_BANK_ACCOUNT_QUEUE,
  type CreateBankAccountJobData,
} from '../queue/jobs/create-bank-account.job.js'

const prisma = new PrismaService()
const createBankAccountQueue = new Queue<CreateBankAccountJobData>(
  CREATE_BANK_ACCOUNT_QUEUE,
  {
    connection: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
  },
)

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [process.env.BETTER_AUTH_TRUSTED_ORIGIN!],
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  user: {
    additionalFields: {
      address: {
        type: 'string',
        required: false,
      },
      cpf: {
        type: 'string',
        required: false,
        unique: true,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: buildBankCustomerDatabaseHooks(prisma, createBankAccountQueue),
  plugins: [
    username({
      minUsernameLength: 1,
      maxUsernameLength: 20,
      usernameValidator: (value) =>
        /^\d+$/.test(value) || value === process.env.MANAGER_USERNAME,
      usernameNormalization: false,
    }),
    bearer(),
    admin() as ReturnType<typeof admin>,
    openAPI(),
  ],
})
