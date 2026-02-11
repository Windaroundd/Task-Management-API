import {
  mysqlTable,
  int,
  text,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core'
import { cards } from './cards'
import { users } from './users'

export const comments = mysqlTable(
  'comments',
  {
    id: int('id').primaryKey().autoincrement(),
    cardId: int('card_id')
      .notNull()
      .references(() => cards.id, { onDelete: 'cascade' }),
    userId: int('user_id')
      .notNull()
      .references(() => users.id),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('comments_card_id_idx').on(table.cardId),
  ],
)
