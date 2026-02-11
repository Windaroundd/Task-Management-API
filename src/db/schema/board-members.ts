import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/mysql-core'
import { boards } from './boards'
import { users } from './users'

export const boardMembers = mysqlTable(
  'board_members',
  {
    id: int('id').primaryKey().autoincrement(),
    boardId: int('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    userId: int('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: varchar('role', { length: 20 }).notNull().default('member'), // owner | member | viewer
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('board_user_unique').on(table.boardId, table.userId),
  ],
)
