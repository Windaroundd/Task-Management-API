import { z } from 'zod'

// ── Board Validators ──────────────────────────────────────────────────

export const createBoardSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less'),
  description: z.string().max(5000).optional(),
})

export const updateBoardSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less')
    .optional(),
  description: z.string().max(5000).optional(),
})

export type CreateBoardInput = z.infer<typeof createBoardSchema>
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>

// ── List Validators ───────────────────────────────────────────────────

export const createListSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less'),
  position: z.number().int().min(0).optional(),
})

export const updateListSchema = z.object({
  title: z
    .string()
    .min(1)
    .max(255)
    .optional(),
  position: z.number().int().min(0).optional(),
})

export const reorderListSchema = z.object({
  listIds: z
    .array(z.number().int().positive())
    .min(1, 'At least one list ID is required'),
})

export type CreateListInput = z.infer<typeof createListSchema>
export type UpdateListInput = z.infer<typeof updateListSchema>
export type ReorderListInput = z.infer<typeof reorderListSchema>

// ── Card Validators ───────────────────────────────────────────────────

export const createCardSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less'),
  description: z.string().max(10000).optional(),
  position: z.number().int().min(0).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
  dueDate: z.string().date().optional(), // YYYY-MM-DD
  assignedTo: z.number().int().positive().optional(),
})

export const updateCardSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(10000).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().date().nullable().optional(),
  assignedTo: z.number().int().positive().nullable().optional(),
  isCompleted: z.boolean().optional(),
})

export const moveCardSchema = z.object({
  targetListId: z.number().int().positive('Target list ID is required'),
  position: z.number().int().min(0),
})

export const reorderCardSchema = z.object({
  cardIds: z
    .array(z.number().int().positive())
    .min(1, 'At least one card ID is required'),
})

export type CreateCardInput = z.infer<typeof createCardSchema>
export type UpdateCardInput = z.infer<typeof updateCardSchema>
export type MoveCardInput = z.infer<typeof moveCardSchema>
export type ReorderCardInput = z.infer<typeof reorderCardSchema>

// ── Query Validators ──────────────────────────────────────────────────

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export const boardIdParamSchema = z.object({
  boardId: z.coerce.number().int().positive(),
})

export const listIdParamSchema = z.object({
  listId: z.coerce.number().int().positive(),
})

export const cardIdParamSchema = z.object({
  cardId: z.coerce.number().int().positive(),
})
