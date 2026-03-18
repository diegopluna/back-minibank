import 'reflect-metadata'

import type { ModuleMetadata } from '@nestjs/common'
import { Test, type TestingModule } from '@nestjs/testing'

export async function createTestingModule(
  imports: NonNullable<ModuleMetadata['imports']>,
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports,
  }).compile()
}
