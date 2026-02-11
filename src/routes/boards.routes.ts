import { Hono } from 'hono'
import { boardService } from '@/container'
import {
  createBoardSchema,
  updateBoardSchema,
  idParamSchema,
  paginationSchema,
} from '@/validators'
import { sendSuccess, sendError } from '@/lib/response'
import type { AppVariables } from '@/types'

const boardRoutes = new Hono<{ Variables: AppVariables }>()

// GET /boards — List all boards for the current user
boardRoutes.get('/', async (c) => {
  // TODO: Replace with auth middleware userId in Phase 2
  const userId = 1
  const { page, limit } = paginationSchema.parse(c.req.query())

  const result = await boardService.getAll(userId, page, limit)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// GET /boards/:id — Get a single board with lists and cards
boardRoutes.get('/:id', async (c) => {
  const { id } = idParamSchema.parse(c.req.param())

  const result = await boardService.getById(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// POST /boards — Create a new board
boardRoutes.post('/', async (c) => {
  const userId = 1
  const body = createBoardSchema.parse(await c.req.json())

  const result = await boardService.create(userId, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data, 201)
})

// PATCH /boards/:id — Update board details
boardRoutes.patch('/:id', async (c) => {
  const { id } = idParamSchema.parse(c.req.param())
  const body = updateBoardSchema.parse(await c.req.json())

  const result = await boardService.update(id, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// DELETE /boards/:id — Delete a board
boardRoutes.delete('/:id', async (c) => {
  const { id } = idParamSchema.parse(c.req.param())

  const result = await boardService.delete(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, { message: 'Board deleted successfully' })
})

export { boardRoutes }
