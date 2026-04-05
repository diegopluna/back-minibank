import {
  AuthGateway,
  CreateCustomerUserInput,
} from '@/domain/bank/application/gateways/auth-gateway.js'
import { auth } from './better-auth.js'
import { User as PrismaUser } from '@/infra/generated/prisma/client.js'

export class BetterAuthGateway implements AuthGateway {
  async createCustomerUser(
    input: CreateCustomerUserInput,
  ): Promise<PrismaUser> {
    const result = await auth.api.signUpEmail({
      body: {
        email: input.email,
        password: input.password,
        name: input.name,
        username: input.username,
        cpf: input.cpf,
        address: input.address,
      },
    })

    return result.user as PrismaUser
  }
}
