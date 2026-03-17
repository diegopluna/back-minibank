import { InMemoryManagersRepository } from '@test/repositories/in-memory-managers-repository.js'
import { FakePasswordHasher } from '@test/cryptography/fake-password-hasher.js'
import { BootstrapAdminManagerUseCase } from './bootstrap-admin-manager.js'

let inMemoryManagersRepository: InMemoryManagersRepository
let fakePasswordHasher: FakePasswordHasher
let sut: BootstrapAdminManagerUseCase

describe('Bootstrap admin manager', () => {
  beforeEach(() => {
    inMemoryManagersRepository = new InMemoryManagersRepository()
    fakePasswordHasher = new FakePasswordHasher()

    sut = new BootstrapAdminManagerUseCase(
      inMemoryManagersRepository,
      fakePasswordHasher,
    )
  })

  it('should seed the administrative manager only once', async () => {
    const firstManager = await sut.execute()
    const secondManager = await sut.execute()

    expect(firstManager.identifier).toBe('gerencia')
    expect(firstManager.hashedPassword).toBe('hashed:minibankmanager')
    expect(secondManager).toBe(firstManager)
    expect(inMemoryManagersRepository.items).toHaveLength(1)
  })
})
