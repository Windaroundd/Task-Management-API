import { eq, sql, asc, count } from 'drizzle-orm'
import { db } from '@/config/database'
import { cards, lists } from '@/db/schema'

// ── Types ─────────────────────────────────────────────────────────────

export type Card = typeof cards.$inferSelect
export type NewCard = typeof cards.$inferInsert

// ── Repository ────────────────────────────────────────────────────────

export function createCardRepository(database = db) {
  return {
    async findById(cardId: number) {
      return database.query.cards.findFirst({
        where: eq(cards.id, cardId),
      })
    },

    async findByIdWithRelations(cardId: number) {
      return database.query.cards.findFirst({
        where: eq(cards.id, cardId),
        with: {
          labels: {
            with: { label: true },
          },
          comments: {
            with: {
              user: {
                columns: { id: true, name: true, avatarUrl: true },
              },
            },
            // Drizzle relational orderBy callbacks don't expose typed params
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            orderBy: (c: any, { desc }: any) => [desc(c.createdAt)],
          },
          assignee: {
            columns: { id: true, name: true, email: true, avatarUrl: true },
          },
        },
      })
    },

    async findAllByList(listId: number, offset: number, limit: number) {
      return database
        .select()
        .from(cards)
        .where(eq(cards.listId, listId))
        .orderBy(asc(cards.position))
        .limit(limit)
        .offset(offset)
    },

    async countByList(listId: number): Promise<number> {
      const [result] = await database
        .select({ count: count() })
        .from(cards)
        .where(eq(cards.listId, listId))
      return result?.count ?? 0
    },

    async getMaxPosition(listId: number): Promise<number> {
      const [result] = await database
        .select({ maxPosition: sql<number>`COALESCE(MAX(${cards.position}), -1)` })
        .from(cards)
        .where(eq(cards.listId, listId))
      return result?.maxPosition ?? -1
    },

    async create(data: NewCard): Promise<number> {
      const [result] = await database.insert(cards).values(data)
      return result.insertId
    },

    async update(cardId: number, data: Record<string, unknown>) {
      await database.update(cards).set(data).where(eq(cards.id, cardId))
    },

    async delete(cardId: number) {
      await database.delete(cards).where(eq(cards.id, cardId))
    },

    async updatePosition(cardId: number, listId: number, position: number) {
      await database
        .update(cards)
        .set({ position })
        .where(sql`${cards.id} = ${cardId} AND ${cards.listId} = ${listId}`)
    },

    async moveToList(cardId: number, targetListId: number, position: number) {
      await database
        .update(cards)
        .set({ listId: targetListId, position })
        .where(eq(cards.id, cardId))
    },

    async getBoardId(cardId: number): Promise<number | null> {
      const result = await database
        .select({ boardId: lists.boardId })
        .from(cards)
        .innerJoin(lists, eq(cards.listId, lists.id))
        .where(eq(cards.id, cardId))
        .limit(1)
      return result[0]?.boardId ?? null
    },
  }
}

export type CardRepository = ReturnType<typeof createCardRepository>
