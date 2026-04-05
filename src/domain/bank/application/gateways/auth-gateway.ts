import { User as PrismaUser } from '@/infra/generated/prisma/client.js'

export interface CreateCustomerUserInput {
  name: string
  email: string
  password: string
  username: string
  cpf: string
  address: string
}

export interface AuthGateway {
  createCustomerUser(input: CreateCustomerUserInput): Promise<PrismaUser>
}
