import { eq, sql, count, asc } from 'drizzle-orm'
import { db } from '@/config/database'
import { boards, boardMembers, lists, cards } from '@/db/schema'

// ── Types ─────────────────────────────────────────────────────────────

export type Board = typeof boards.$inferSelect
export type NewBoard = typeof boards.$inferInsert
export type BoardMember = typeof boardMembers.$inferSelect
export type NewBoardMember = typeof boardMembers.$inferInsert

export interface BoardWithRole {
  id: number
  title: string
  description: string | null
  createdBy: number
  createdAt: Date
  updatedAt: Date
  role: string
}

// ── Repository ────────────────────────────────────────────────────────

export function createBoardRepository(database = db) {
  return {
    async findById(boardId: number) {
      return database.query.boards.findFirst({
        where: eq(boards.id, boardId),
      })
    },

    async findByIdWithRelations(boardId: number) {
      return database.query.boards.findFirst({
        where: eq(boards.id, boardId),
        with: {
          lists: {
            orderBy: asc(lists.position),
            with: {
              cards: {
                orderBy: asc(cards.position),
              },
            },
          },
          members: {
            with: {
              user: {
                columns: {
                  id: true,
                  name: true,
                  email: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      })
    },

    async findAllByUserId(userId: number, offset: number, limit: number) {
      return database
        .select({
          id: boards.id,
          title: boards.title,
          description: boards.description,
          createdBy: boards.createdBy,
          createdAt: boards.createdAt,
          updatedAt: boards.updatedAt,
          role: boardMembers.role,
        })
        .from(boards)
        .innerJoin(boardMembers, eq(boards.id, boardMembers.boardId))
        .where(eq(boardMembers.userId, userId))
        .orderBy(sql`${boards.updatedAt} DESC`)
        .limit(limit)
        .offset(offset)
    },

    async countByUserId(userId: number): Promise<number> {
      const [result] = await database
        .select({ count: count() })
        .from(boardMembers)
        .where(eq(boardMembers.userId, userId))
      return result?.count ?? 0
    },

    async create(data: NewBoard): Promise<number> {
      const [result] = await database.insert(boards).values(data)
      return result.insertId
    },

    async update(boardId: number, data: Partial<Omit<Board, 'id' | 'createdAt'>>) {
      await database.update(boards).set(data).where(eq(boards.id, boardId))
    },

    async delete(boardId: number) {
      await database.delete(boards).where(eq(boards.id, boardId))
    },

    async addMember(data: NewBoardMember) {
      await database.insert(boardMembers).values(data)
    },

    async findMember(boardId: number, userId: number) {
      return database.query.boardMembers.findFirst({
        where: sql`${boardMembers.boardId} = ${boardId} AND ${boardMembers.userId} = ${userId}`,
      })
    },
  }
}

export type BoardRepository = ReturnType<typeof createBoardRepository>
