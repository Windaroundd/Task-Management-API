/**
 * Test data factories — create entities with sensible defaults
 * Use in tests and seed scripts. Override any field as needed.
 */

import type { NewBoard } from '@/repositories/board.repository'
import type { NewList } from '@/repositories/list.repository'
import type { NewCard } from '@/repositories/card.repository'

let counter = 0
function nextId() {
  return ++counter
}

export function resetCounter() {
  counter = 0
}

// ── Board Factory ─────────────────────────────────────────────────────

export function buildBoard(overrides: Partial<NewBoard> = {}): NewBoard {
  const n = nextId()
  return {
    title: `Board ${n}`,
    description: `Description for board ${n}`,
    createdBy: 1,
    ...overrides,
  }
}

// ── List Factory ──────────────────────────────────────────────────────

export function buildList(
  boardId: number,
  overrides: Partial<NewList> = {},
): NewList {
  const n = nextId()
  return {
    boardId,
    title: `List ${n}`,
    position: n - 1,
    ...overrides,
  }
}

// ── Card Factory ──────────────────────────────────────────────────────

export function buildCard(
  listId: number,
  overrides: Partial<NewCard> = {},
): NewCard {
  const n = nextId()
  return {
    listId,
    title: `Card ${n}`,
    description: `Description for card ${n}`,
    position: n - 1,
    priority: 'medium',
    isCompleted: false,
    ...overrides,
  }
}
