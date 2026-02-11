import type { Logger } from 'pino'
import type { BoardRepository } from '@/repositories/board.repository'
import type { CreateBoardInput, UpdateBoardInput } from '@/validators'
import { ok, err, type Result } from '@/lib/result'
import { NotFoundError } from '@/lib/errors'
import {
  toBoardDetail,
  toBoardListItem,
  toPaginated,
  type BoardDetailResponse,
  type BoardListItemResponse,
  type PaginatedResponse,
} from '@/dtos'

// ── Dependencies ──────────────────────────────────────────────────────

interface BoardServiceDeps {
  boardRepo: BoardRepository
  logger: Logger
}

// ── Service Factory ───────────────────────────────────────────────────

export function createBoardService({ boardRepo, logger }: BoardServiceDeps) {
  return {
    /**
     * Get all boards the user is a member of (or created)
     */
    async getAll(
      userId: number,
      page: number,
      limit: number,
    ): Promise<Result<PaginatedResponse<BoardListItemResponse>>> {
      const offset = (page - 1) * limit

      const [boards, total] = await Promise.all([
        boardRepo.findAllByUserId(userId, offset, limit),
        boardRepo.countByUserId(userId),
      ])

      const data = boards.map(toBoardListItem)

      logger.debug({ userId, page, limit, total }, 'Fetched boards for user')

      return ok(toPaginated(data, page, limit, total))
    },

    /**
     * Get a single board with its lists, cards, and members
     */
    async getById(boardId: number): Promise<Result<BoardDetailResponse>> {
      const board = await boardRepo.findByIdWithRelations(boardId)

      if (!board) {
        return err(new NotFoundError('Board not found'))
      }

      return ok(toBoardDetail(board))
    },

    /**
     * Create a new board and add the creator as owner
     */
    async create(
      userId: number,
      input: CreateBoardInput,
    ): Promise<Result<BoardDetailResponse>> {
      const boardId = await boardRepo.create({
        title: input.title,
        description: input.description,
        createdBy: userId,
      })

      await boardRepo.addMember({
        boardId,
        userId,
        role: 'owner',
      })

      logger.info({ userId, boardId }, 'Board created')

      return this.getById(boardId)
    },

    /**
     * Update board details
     */
    async update(
      boardId: number,
      input: UpdateBoardInput,
    ): Promise<Result<BoardDetailResponse>> {
      const existing = await boardRepo.findById(boardId)

      if (!existing) {
        return err(new NotFoundError('Board not found'))
      }

      await boardRepo.update(boardId, input)

      logger.info({ boardId, updates: input }, 'Board updated')

      return this.getById(boardId)
    },

    /**
     * Delete a board (cascades to lists, cards, etc.)
     */
    async delete(boardId: number): Promise<Result<void>> {
      const existing = await boardRepo.findById(boardId)

      if (!existing) {
        return err(new NotFoundError('Board not found'))
      }

      await boardRepo.delete(boardId)

      logger.info({ boardId }, 'Board deleted')

      return ok(undefined)
    },

    /**
     * Check if a user is a member of a board and return their role
     */
    async getMemberRole(
      boardId: number,
      userId: number,
    ): Promise<string | null> {
      const member = await boardRepo.findMember(boardId, userId)
      return member?.role ?? null
    },
  }
}

export type BoardService = ReturnType<typeof createBoardService>
