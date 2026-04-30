export interface TransactionManager {
  runInTransaction<T>(callback: () => Promise<T>): Promise<T>
}
