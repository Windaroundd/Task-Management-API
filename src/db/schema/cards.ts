import {
  mysqlTable,
  int,
  varchar,
  text,
  date,
  boolean,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core'
import { lists } from './lists'
import { users } from './users'

export const cards = mysqlTable(
  'cards',
  {
    id: int('id').primaryKey().autoincrement(),
    listId: int('list_id')
      .notNull()
      .references(() => lists.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    position: int('position').notNull().default(0),
    assignedTo: int('assigned_to').references(() => users.id, { onDelete: 'set null' }),
    priority: varchar('priority', { length: 20 }).default('medium'), // low | medium | high | urgent
    dueDate: date('due_date'),
    isCompleted: boolean('is_completed').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('cards_list_id_idx').on(table.listId),
    index('cards_assigned_to_idx').on(table.assignedTo),
    index('cards_position_idx').on(table.listId, table.position),
  ],
)
