/**
 * Data Transfer Objects — transform DB entities into API responses.
 * Controls exactly what data is exposed to clients.
 *
 * Input types are derived from the repository return types using
 * NonNullable<Awaited<ReturnType<...>>> to stay in sync with Drizzle.
 */

import type { BoardRepository } from '@/repositories/board.repository'
import type { ListRepository } from '@/repositories/list.repository'
import type { CardRepository } from '@/repositories/card.repository'

// ── Infer actual types from repository methods ────────────────────────
// This ensures DTOs always accept what the repositories actually return,
// even when Drizzle's circular schema inference produces loose types.

type BoardRow = NonNullable<Awaited<ReturnType<BoardRepository['findById']>>>
type BoardRowWithRelations = NonNullable<
  Awaited<ReturnType<BoardRepository['findByIdWithRelations']>>
>
type BoardRowWithRole = Awaited<ReturnType<BoardRepository['findAllByUserId']>>[number]

type ListRowWithCards = NonNullable<Awaited<ReturnType<ListRepository['findByIdWithCards']>>>
type ListRowFromBoard = Awaited<ReturnType<ListRepository['findAllByBoard']>>[number]

type CardRow = Awaited<ReturnType<CardRepository['findAllByList']>>[number]
type CardRowWithRelations = NonNullable<
  Awaited<ReturnType<CardRepository['findByIdWithRelations']>>
>

// Re-export the base types for use in services
export type { BoardRow, CardRow }

// ── Board DTOs ────────────────────────────────────────────────────────

export interface BoardResponse {
  id: number
  title: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export interface BoardListItemResponse extends BoardResponse {
  role: string
}

export interface BoardDetailResponse extends BoardResponse {
  lists: ListWithCardsResponse[]
  members: BoardMemberResponse[]
}

export interface BoardMemberResponse {
  id: number
  name: string
  email: string
  avatarUrl: string | null
  role: string
}

export function toBoardResponse(board: BoardRow): BoardResponse {
  return {
    id: board.id,
    title: board.title,
    description: board.description,
    createdAt: toISOString(board.createdAt),
    updatedAt: toISOString(board.updatedAt),
  }
}

export function toBoardListItem(board: BoardRowWithRole): BoardListItemResponse {
  return {
    id: board.id,
    title: board.title,
    description: board.description,
    createdAt: toISOString(board.createdAt),
    updatedAt: toISOString(board.updatedAt),
    role: board.role,
  }
}

export function toBoardDetail(board: BoardRowWithRelations): BoardDetailResponse {
  return {
    id: board.id,
    title: board.title,
    description: board.description,
    createdAt: toISOString(board.createdAt),
    updatedAt: toISOString(board.updatedAt),
    lists: board.lists.map((list) => ({
      id: list.id,
      boardId: list.boardId,
      title: list.title,
      position: list.position,
      createdAt: toISOString(list.createdAt),
      updatedAt: toISOString(list.updatedAt),
      cards: list.cards.map(mapCard),
    })),
    members: board.members.map((m) => ({
      id: m.user.id,
      name: m.user.name,
      email: m.user.email,
      avatarUrl: m.user.avatarUrl,
      role: m.role,
    })),
  }
}

// ── List DTOs ─────────────────────────────────────────────────────────

export interface ListResponse {
  id: number
  boardId: number
  title: string
  position: number
  createdAt: string
  updatedAt: string
}

export interface ListWithCardsResponse extends ListResponse {
  cards: CardResponse[]
}

export function toListWithCards(list: ListRowWithCards | ListRowFromBoard): ListWithCardsResponse {
  return {
    id: list.id,
    boardId: list.boardId,
    title: list.title,
    position: list.position,
    createdAt: toISOString(list.createdAt),
    updatedAt: toISOString(list.updatedAt),
    cards: list.cards.map(mapCard),
  }
}

// ── Card DTOs ─────────────────────────────────────────────────────────

export interface CardResponse {
  id: number
  listId: number
  title: string
  description: string | null
  position: number
  priority: string | null
  dueDate: string | null
  isCompleted: boolean
  createdAt: string
  updatedAt: string
}

export interface CardDetailResponse extends CardResponse {
  assignee: CardAssigneeResponse | null
  labels: CardLabelResponse[]
  comments: CardCommentResponse[]
}

export interface CardAssigneeResponse {
  id: number
  name: string
  email: string
  avatarUrl: string | null
}

export interface CardLabelResponse {
  id: number
  name: string
  color: string
}

export interface CardCommentResponse {
  id: number
  content: string
  createdAt: string
  updatedAt: string
  user: {
    id: number
    name: string
    avatarUrl: string | null
  }
}

export function toCardResponse(card: CardRow): CardResponse {
  return mapCard(card)
}

export function toCardDetail(card: CardRowWithRelations): CardDetailResponse {
  return {
    ...mapCard(card),
    assignee: card.assignee
      ? {
          id: card.assignee.id,
          name: card.assignee.name,
          email: card.assignee.email,
          avatarUrl: card.assignee.avatarUrl,
        }
      : null,
    labels: card.labels.map((cl) => ({
      id: cl.label.id,
      name: cl.label.name,
      color: cl.label.color,
    })),
    comments: card.comments.map((c) => ({
      id: c.id,
      content: c.content,
      createdAt: toISOString(c.createdAt),
      updatedAt: toISOString(c.updatedAt),
      user: {
        id: c.user.id,
        name: c.user.name,
        avatarUrl: c.user.avatarUrl,
      },
    })),
  }
}

// ── Pagination DTO ────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function toPaginated<T>(
  data: T[],
  page: number,
  limit: number,
  total: number,
): PaginatedResponse<T> {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  }
}

// ── Internal helpers ──────────────────────────────────────────────────

/** Shared card mapping used by both list-level and detail-level transforms */
function mapCard(card: CardRow): CardResponse {
  return {
    id: card.id,
    listId: card.listId,
    title: card.title,
    description: card.description,
    position: card.position,
    priority: card.priority,
    dueDate: card.dueDate ? toISOString(card.dueDate) : null,
    isCompleted: card.isCompleted,
    createdAt: toISOString(card.createdAt),
    updatedAt: toISOString(card.updatedAt),
  }
}

function toISOString(date: Date | string): string {
  if (date instanceof Date) return date.toISOString()
  return new Date(date).toISOString()
}
