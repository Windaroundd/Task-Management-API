import type { Logger } from 'pino'
import type { CardRepository } from '@/repositories/card.repository'
import type { ListRepository } from '@/repositories/list.repository'
import type { CreateCardInput, UpdateCardInput, MoveCardInput } from '@/validators'
import { ok, err, type Result } from '@/lib/result'
import { NotFoundError } from '@/lib/errors'
import {
  toCardResponse,
  toCardDetail,
  toPaginated,
  type CardDetailResponse,
  type CardResponse,
  type PaginatedResponse,
} from '@/dtos'

// ── Dependencies ──────────────────────────────────────────────────────

interface CardServiceDeps {
  cardRepo: CardRepository
  listRepo: ListRepository
  logger: Logger
}

// ── Service Factory ───────────────────────────────────────────────────

export function createCardService({ cardRepo, listRepo, logger }: CardServiceDeps) {
  return {
    /**
     * Get all cards for a list, ordered by position
     */
    async getAllByList(
      listId: number,
      page: number,
      limit: number,
    ): Promise<Result<PaginatedResponse<CardResponse>>> {
      const offset = (page - 1) * limit

      const [cardRows, total] = await Promise.all([
        cardRepo.findAllByList(listId, offset, limit),
        cardRepo.countByList(listId),
      ])

      const data = cardRows.map(toCardResponse)

      return ok(toPaginated(data, page, limit, total))
    },

    /**
     * Get a single card by ID with all relations
     */
    async getById(cardId: number): Promise<Result<CardDetailResponse>> {
      const card = await cardRepo.findByIdWithRelations(cardId)

      if (!card) {
        return err(new NotFoundError('Card not found'))
      }

      return ok(toCardDetail(card))
    },

    /**
     * Create a new card in a list
     */
    async create(
      listId: number,
      input: CreateCardInput,
    ): Promise<Result<CardDetailResponse>> {
      // Verify the list exists
      const list = await listRepo.findById(listId)

      if (!list) {
        return err(new NotFoundError('List not found'))
      }

      // Auto-position if not provided
      let position = input.position
      if (position === undefined) {
        const maxPos = await cardRepo.getMaxPosition(listId)
        position = maxPos + 1
      }

      const cardId = await cardRepo.create({
        listId,
        title: input.title,
        description: input.description,
        position,
        priority: input.priority,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        assignedTo: input.assignedTo,
      })

      logger.info({ listId, cardId }, 'Card created')

      return this.getById(cardId)
    },

    /**
     * Update a card
     */
    async update(
      cardId: number,
      input: UpdateCardInput,
    ): Promise<Result<CardDetailResponse>> {
      const existing = await cardRepo.findById(cardId)

      if (!existing) {
        return err(new NotFoundError('Card not found'))
      }

      // Convert dueDate string to Date if present
      const updateData: Record<string, unknown> = { ...input }
      if (input.dueDate !== undefined) {
        updateData.dueDate = input.dueDate ? new Date(input.dueDate) : null
      }

      await cardRepo.update(cardId, updateData)

      logger.info({ cardId, updates: Object.keys(input) }, 'Card updated')

      return this.getById(cardId)
    },

    /**
     * Move a card to a different list and/or position
     */
    async move(
      cardId: number,
      input: MoveCardInput,
    ): Promise<Result<CardDetailResponse>> {
      const existing = await cardRepo.findById(cardId)

      if (!existing) {
        return err(new NotFoundError('Card not found'))
      }

      const targetList = await listRepo.findById(input.targetListId)

      if (!targetList) {
        return err(new NotFoundError('Target list not found'))
      }

      await cardRepo.moveToList(cardId, input.targetListId, input.position)

      logger.info(
        {
          cardId,
          fromListId: existing.listId,
          toListId: input.targetListId,
          position: input.position,
        },
        'Card moved',
      )

      return this.getById(cardId)
    },

    /**
     * Delete a card
     */
    async delete(cardId: number): Promise<Result<void>> {
      const existing = await cardRepo.findById(cardId)

      if (!existing) {
        return err(new NotFoundError('Card not found'))
      }

      await cardRepo.delete(cardId)

      logger.info({ cardId, listId: existing.listId }, 'Card deleted')

      return ok(undefined)
    },

    /**
     * Reorder cards within a list
     */
    async reorder(listId: number, cardIds: number[]): Promise<Result<void>> {
      const updates = cardIds.map((id, index) =>
        cardRepo.updatePosition(id, listId, index),
      )

      await Promise.all(updates)

      logger.info({ listId, cardIds }, 'Cards reordered')

      return ok(undefined)
    },

    /**
     * Get the board ID a card belongs to (for authorization)
     */
    async getBoardId(cardId: number): Promise<number | null> {
      return cardRepo.getBoardId(cardId)
    },
  }
}

export type CardService = ReturnType<typeof createCardService>
