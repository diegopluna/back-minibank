import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const accountNumberSequence = pgSequence('account_number_seq', {
  startWith: 100001,
  increment: 1,
})

export const accountsTable = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    keycloakUserId: text('keycloak_user_id'),
    name: text('name').notNull(),
    cpf: text('cpf').notNull(),
    email: text('email').notNull(),
    accountNumber: integer('account_number')
      .notNull()
      .default(sql`nextval('account_number_seq')`),
    balanceInCents: integer('balance_in_cents').notNull(),
    addressStreet: text('address_street').notNull(),
    addressNumber: text('address_number').notNull(),
    addressNeighborhood: text('address_neighborhood').notNull(),
    addressCity: text('address_city').notNull(),
    addressState: text('address_state').notNull(),
    addressZipCode: text('address_zip_code').notNull(),
    addressComplement: text('address_complement'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('accounts_cpf_unique').on(table.cpf),
    uniqueIndex('accounts_email_unique').on(table.email),
    uniqueIndex('accounts_account_number_unique').on(table.accountNumber),
    uniqueIndex('accounts_keycloak_user_id_unique').on(table.keycloakUserId),
  ],
)

export const statementEntriesTable = pgTable(
  'statement_entries',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accountsTable.id, {
        onDelete: 'restrict',
        onUpdate: 'cascade',
      }),
    type: text('type').notNull(),
    amountInCents: integer('amount_in_cents').notNull(),
    referenceId: text('reference_id'),
    counterpartAccountId: text('counterpart_account_id'),
    counterpartAccountNumber: integer('counterpart_account_number'),
    counterpartName: text('counterpart_name'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('statement_entries_account_created_at_idx').on(
      table.accountId,
      table.createdAt,
    ),
    index('statement_entries_reference_id_idx').on(table.referenceId),
  ],
)

export const transfersTable = pgTable(
  'transfers',
  {
    id: text('id').primaryKey(),
    sourceAccountId: text('source_account_id')
      .notNull()
      .references(() => accountsTable.id, {
        onDelete: 'restrict',
        onUpdate: 'cascade',
      }),
    destinationAccountId: text('destination_account_id')
      .notNull()
      .references(() => accountsTable.id, {
        onDelete: 'restrict',
        onUpdate: 'cascade',
      }),
    amountInCents: integer('amount_in_cents').notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('transfers_source_account_idx').on(table.sourceAccountId),
    index('transfers_destination_account_idx').on(table.destinationAccountId),
    index('transfers_created_at_idx').on(table.createdAt),
  ],
)
