import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { accountsTable } from './accounts.js'

export const loansTable = pgTable(
  'loans',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accountsTable.id, {
        onDelete: 'restrict',
        onUpdate: 'cascade',
      }),
    amountInCents: integer('amount_in_cents').notNull(),
    reason: text('reason').notNull(),
    status: text('status').notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('loans_account_idx').on(table.accountId),
    index('loans_status_idx').on(table.status),
    uniqueIndex('loans_pending_account_unique')
      .on(table.accountId)
      .where(sql`${table.status} = 'pending'`),
  ],
)

export const loanHistoryEntriesTable = pgTable(
  'loan_history_entries',
  {
    id: text('id').primaryKey(),
    loanId: text('loan_id')
      .notNull()
      .references(() => loansTable.id, {
        onDelete: 'cascade',
        onUpdate: 'cascade',
      }),
    type: text('type').notNull(),
    description: text('description').notNull(),
    actorRole: text('actor_role'),
    actorId: text('actor_id'),
    actorIdentifier: text('actor_identifier'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('loan_history_entries_loan_created_at_idx').on(
      table.loanId,
      table.createdAt,
    ),
  ],
)
