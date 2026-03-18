import { Inject, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Env } from './env.js'

@Injectable()
export class EnvService {
  constructor(
    @Inject(ConfigService)
    private readonly configService: ConfigService<Env, true>,
  ) {}

  get<Key extends keyof Env>(key: Key): Env[Key] {
    return this.configService.get(key, { infer: true })
  }
}
