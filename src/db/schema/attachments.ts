import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core'
import { cards } from './cards'
import { users } from './users'

export const attachments = mysqlTable(
  'attachments',
  {
    id: int('id').primaryKey().autoincrement(),
    cardId: int('card_id')
      .notNull()
      .references(() => cards.id, { onDelete: 'cascade' }),
    uploadedBy: int('uploaded_by')
      .notNull()
      .references(() => users.id),
    filename: varchar('filename', { length: 255 }).notNull(),
    url: varchar('url', { length: 500 }).notNull(),
    size: int('size').notNull(), // in bytes
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('attachments_card_id_idx').on(table.cardId),
  ],
)
