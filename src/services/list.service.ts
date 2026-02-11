import type { Logger } from 'pino'
import type { ListRepository } from '@/repositories/list.repository'
import type { CreateListInput, UpdateListInput } from '@/validators'
import { ok, err, type Result } from '@/lib/result'
import { NotFoundError } from '@/lib/errors'
import {
  toListWithCards,
  type ListWithCardsResponse,
} from '@/dtos'

// ── Dependencies ──────────────────────────────────────────────────────

interface ListServiceDeps {
  listRepo: ListRepository
  logger: Logger
}

// ── Service Factory ───────────────────────────────────────────────────

export function createListService({ listRepo, logger }: ListServiceDeps) {
  return {
    /**
     * Get all lists for a board, ordered by position
     */
    async getAllByBoard(boardId: number): Promise<Result<ListWithCardsResponse[]>> {
      const lists = await listRepo.findAllByBoard(boardId)
      return ok(lists.map(toListWithCards))
    },

    /**
     * Get a single list by ID with its cards
     */
    async getById(listId: number): Promise<Result<ListWithCardsResponse>> {
      const list = await listRepo.findByIdWithCards(listId)

      if (!list) {
        return err(new NotFoundError('List not found'))
      }

      return ok(toListWithCards(list))
    },

    /**
     * Create a new list in a board
     */
    async create(
      boardId: number,
      input: CreateListInput,
    ): Promise<Result<ListWithCardsResponse>> {
      // Auto-position if not provided
      let position = input.position
      if (position === undefined) {
        const maxPos = await listRepo.getMaxPosition(boardId)
        position = maxPos + 1
      }

      const listId = await listRepo.create({
        boardId,
        title: input.title,
        position,
      })

      logger.info({ boardId, listId }, 'List created')

      return this.getById(listId)
    },

    /**
     * Update a list
     */
    async update(
      listId: number,
      input: UpdateListInput,
    ): Promise<Result<ListWithCardsResponse>> {
      const existing = await listRepo.findById(listId)

      if (!existing) {
        return err(new NotFoundError('List not found'))
      }

      await listRepo.update(listId, input)

      logger.info({ listId, updates: input }, 'List updated')

      return this.getById(listId)
    },

    /**
     * Delete a list (cascades to cards)
     */
    async delete(listId: number): Promise<Result<void>> {
      const existing = await listRepo.findById(listId)

      if (!existing) {
        return err(new NotFoundError('List not found'))
      }

      await listRepo.delete(listId)

      logger.info({ listId, boardId: existing.boardId }, 'List deleted')

      return ok(undefined)
    },

    /**
     * Reorder lists within a board
     */
    async reorder(
      boardId: number,
      listIds: number[],
    ): Promise<Result<ListWithCardsResponse[]>> {
      const updates = listIds.map((id, index) =>
        listRepo.updatePosition(id, boardId, index),
      )

      await Promise.all(updates)

      logger.info({ boardId, listIds }, 'Lists reordered')

      return this.getAllByBoard(boardId)
    },
  }
}

export type ListService = ReturnType<typeof createListService>
