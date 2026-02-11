/**
 * Dependency Injection Container
 *
 * Centralizes the wiring of all dependencies.
 * Each service receives its dependencies explicitly via factory functions.
 *
 * Benefits:
 * - Single source of truth for dependency graph
 * - Easy to swap implementations (e.g. test mocks)
 * - No hidden global state
 */

import { createChildLogger } from '@/lib/logger'

// Repositories
import { createBoardRepository } from '@/repositories/board.repository'
import { createListRepository } from '@/repositories/list.repository'
import { createCardRepository } from '@/repositories/card.repository'

// Services
import { createBoardService } from '@/services/board.service'
import { createListService } from '@/services/list.service'
import { createCardService } from '@/services/card.service'

// ── Create Repositories ───────────────────────────────────────────────

export const boardRepo = createBoardRepository()
export const listRepo = createListRepository()
export const cardRepo = createCardRepository()

// ── Create Services ───────────────────────────────────────────────────

export const boardService = createBoardService({
  boardRepo,
  logger: createChildLogger({ service: 'board' }),
})

export const listService = createListService({
  listRepo,
  logger: createChildLogger({ service: 'list' }),
})

export const cardService = createCardService({
  cardRepo,
  listRepo,
  logger: createChildLogger({ service: 'card' }),
})
