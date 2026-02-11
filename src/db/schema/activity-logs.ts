import {
  mysqlTable,
  int,
  varchar,
  json,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core'
import { boards } from './boards'
import { users } from './users'

export const activityLogs = mysqlTable(
  'activity_logs',
  {
    id: int('id').primaryKey().autoincrement(),
    boardId: int('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    userId: int('user_id')
      .notNull()
      .references(() => users.id),
    action: varchar('action', { length: 100 }).notNull(), // e.g. card.created, card.moved, list.deleted
    metadata: json('metadata'), // flexible payload depending on action type
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('activity_logs_board_id_idx').on(table.boardId),
    index('activity_logs_created_at_idx').on(table.createdAt),
  ],
)
