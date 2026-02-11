import {
  mysqlTable,
  int,
  primaryKey,
} from 'drizzle-orm/mysql-core'
import { cards } from './cards'
import { labels } from './labels'

export const cardLabels = mysqlTable(
  'card_labels',
  {
    cardId: int('card_id')
      .notNull()
      .references(() => cards.id, { onDelete: 'cascade' }),
    labelId: int('label_id')
      .notNull()
      .references(() => labels.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.cardId, table.labelId] }),
  ],
)
