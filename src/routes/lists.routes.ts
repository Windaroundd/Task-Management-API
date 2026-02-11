import { Hono } from 'hono'
import { listService } from '@/container'
import {
  createListSchema,
  updateListSchema,
  reorderListSchema,
  boardIdParamSchema,
  idParamSchema,
} from '@/validators'
import { sendSuccess, sendError } from '@/lib/response'
import type { AppVariables } from '@/types'

const listRoutes = new Hono<{ Variables: AppVariables }>()

// GET /boards/:boardId/lists
listRoutes.get('/', async (c) => {
  const { boardId } = boardIdParamSchema.parse(c.req.param())

  const result = await listService.getAllByBoard(boardId)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// GET /boards/:boardId/lists/:id
listRoutes.get('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })

  const result = await listService.getById(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// POST /boards/:boardId/lists
listRoutes.post('/', async (c) => {
  const { boardId } = boardIdParamSchema.parse(c.req.param())
  const body = createListSchema.parse(await c.req.json())

  const result = await listService.create(boardId, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data, 201)
})

// PATCH /boards/:boardId/lists/:id
listRoutes.patch('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })
  const body = updateListSchema.parse(await c.req.json())

  const result = await listService.update(id, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// DELETE /boards/:boardId/lists/:id
listRoutes.delete('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })

  const result = await listService.delete(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, { message: 'List deleted successfully' })
})

// PUT /boards/:boardId/lists/reorder
listRoutes.put('/reorder', async (c) => {
  const { boardId } = boardIdParamSchema.parse(c.req.param())
  const { listIds } = reorderListSchema.parse(await c.req.json())

  const result = await listService.reorder(boardId, listIds)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

export { listRoutes }
