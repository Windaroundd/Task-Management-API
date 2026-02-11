import { eq, sql, asc } from 'drizzle-orm'
import { db } from '@/config/database'
import { lists } from '@/db/schema'

// ── Types ─────────────────────────────────────────────────────────────

export type List = typeof lists.$inferSelect
export type NewList = typeof lists.$inferInsert

// ── Repository ────────────────────────────────────────────────────────

export function createListRepository(database = db) {
  return {
    async findById(listId: number) {
      return database.query.lists.findFirst({
        where: eq(lists.id, listId),
      })
    },

    async findByIdWithCards(listId: number) {
      return database.query.lists.findFirst({
        where: eq(lists.id, listId),
        with: {
          cards: {
            // Drizzle relational orderBy callbacks don't expose typed params
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            orderBy: (c: any, { asc }: any) => [asc(c.position)],
          },
        },
      })
    },

    async findAllByBoard(boardId: number) {
      return database.query.lists.findMany({
        where: eq(lists.boardId, boardId),
        orderBy: [asc(lists.position)],
        with: {
          cards: {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            orderBy: (c: any, { asc }: any) => [asc(c.position)],
          },
        },
      })
    },

    async getMaxPosition(boardId: number): Promise<number> {
      const [result] = await database
        .select({ maxPosition: sql<number>`COALESCE(MAX(${lists.position}), -1)` })
        .from(lists)
        .where(eq(lists.boardId, boardId))
      return result?.maxPosition ?? -1
    },

    async create(data: NewList): Promise<number> {
      const [result] = await database.insert(lists).values(data)
      return result.insertId
    },

    async update(listId: number, data: Partial<Omit<List, 'id' | 'createdAt' | 'boardId'>>) {
      await database.update(lists).set(data).where(eq(lists.id, listId))
    },

    async delete(listId: number) {
      await database.delete(lists).where(eq(lists.id, listId))
    },

    async updatePosition(listId: number, boardId: number, position: number) {
      await database
        .update(lists)
        .set({ position })
        .where(sql`${lists.id} = ${listId} AND ${lists.boardId} = ${boardId}`)
    },
  }
}

export type ListRepository = ReturnType<typeof createListRepository>
