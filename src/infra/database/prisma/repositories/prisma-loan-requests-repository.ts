import {
  FindManyLoanRequestsParams,
  LoanRequestsRepository,
} from '@/domain/bank/application/repositories/loan-requests-repository.js'
import { LoanRequest } from '@/domain/bank/enterprise/entities/loan-request.js'
import { PrismaLoanRequestMapper } from '../mappers/prisma-loan-request-mapper.js'
import { PrismaService } from '../prisma.service.js'
import { getClient } from '../prisma-transaction-manager.js'

export class PrismaLoanRequestsRepository implements LoanRequestsRepository {
  constructor(private prisma: PrismaService) {}

  async create(loanRequest: LoanRequest): Promise<void> {
    await getClient(this.prisma).bankLoanRequest.create({
      data: PrismaLoanRequestMapper.toPrisma(loanRequest),
    })
  }

  async save(loanRequest: LoanRequest): Promise<void> {
    await getClient(this.prisma).bankLoanRequest.update({
      where: { id: loanRequest.id.toString() },
      data: {
        status: loanRequest.status,
        reviewedAt: loanRequest.reviewedAt ?? null,
      },
    })
  }

  async findById(id: string): Promise<LoanRequest | null> {
    const loanRequest = await getClient(this.prisma).bankLoanRequest.findUnique({
      where: { id },
    })

    if (!loanRequest) {
      return null
    }

    return PrismaLoanRequestMapper.toDomain(loanRequest)
  }

  async findMany(params?: FindManyLoanRequestsParams): Promise<LoanRequest[]> {
    const loanRequests = await getClient(this.prisma).bankLoanRequest.findMany({
      where: params?.status ? { status: params.status } : undefined,
      orderBy: { requestedAt: 'desc' },
    })

    return loanRequests.map(PrismaLoanRequestMapper.toDomain)
  }
}
