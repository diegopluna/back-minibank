import { Entity } from './entity.js'

interface TestEntityProps {
  value: string
}

class TestEntity extends Entity<TestEntityProps> {
  get value() {
    return this.props.value
  }

  static create(props: TestEntityProps, id?: string) {
    return new TestEntity(props, id)
  }
}

test('it should create an id when one is not provided', () => {
  const entity = TestEntity.create({ value: 'example' })

  expect(entity.id).toEqual(expect.any(String))
})

test('it should compare entities by id', () => {
  const firstEntity = TestEntity.create({ value: 'first' }, 'shared-id')
  const secondEntity = TestEntity.create({ value: 'second' }, 'shared-id')

  expect(firstEntity.equals(secondEntity)).toBe(true)
})
