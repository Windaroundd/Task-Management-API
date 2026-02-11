import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core'
import { boards } from './boards'

export const lists = mysqlTable(
  'lists',
  {
    id: int('id').primaryKey().autoincrement(),
    boardId: int('board_id')
      .notNull()
      .references(() => boards.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    position: int('position').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('lists_board_id_idx').on(table.boardId),
    index('lists_position_idx').on(table.boardId, table.position),
  ],
)
