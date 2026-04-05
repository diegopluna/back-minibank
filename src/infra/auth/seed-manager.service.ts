import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common'
import { EnvService } from '../env/env.service.js'
import { PrismaService } from '../database/prisma/prisma.service.js'
import { auth } from './better-auth.js'

@Injectable()
export class SeedManagerService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedManagerService.name)

  constructor(
    private readonly env: EnvService,
    private readonly prisma: PrismaService,
  ) {}

  async onApplicationBootstrap() {
    const username = this.env.get('MANAGER_USERNAME')

    const existing = await this.prisma.user.findFirst({
      where: { username },
    })

    if (existing) {
      this.logger.log(`Manager user "${username}" already exists, skipping seed`)
      return
    }

    const email = this.env.get('MANAGER_EMAIL')
    const password = this.env.get('MANAGER_PASSWORD')
    const name = this.env.get('MANAGER_NAME')

    const result = await auth.api.signUpEmail({
      body: { email, password, name },
    })

    await this.prisma.user.update({
      where: { id: result.user.id },
      data: { username, role: 'admin' },
    })

    this.logger.log(`Manager user "${username}" seeded successfully`)
  }
}
