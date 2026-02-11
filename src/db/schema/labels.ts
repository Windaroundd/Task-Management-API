import {
  mysqlTable,
  int,
  varchar,
} from 'drizzle-orm/mysql-core'
import { boards } from './boards'

export const labels = mysqlTable('labels', {
  id: int('id').primaryKey().autoincrement(),
  boardId: int('board_id')
    .notNull()
    .references(() => boards.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  color: varchar('color', { length: 7 }).notNull(), // hex color e.g. #FF5733
})
