import { Hono } from 'hono'
import { cardService } from '@/container'
import {
  createCardSchema,
  updateCardSchema,
  moveCardSchema,
  reorderCardSchema,
  listIdParamSchema,
  idParamSchema,
  paginationSchema,
} from '@/validators'
import { sendSuccess, sendError } from '@/lib/response'
import type { AppVariables } from '@/types'

const cardRoutes = new Hono<{ Variables: AppVariables }>()

// GET /lists/:listId/cards
cardRoutes.get('/', async (c) => {
  const { listId } = listIdParamSchema.parse(c.req.param())
  const { page, limit } = paginationSchema.parse(c.req.query())

  const result = await cardService.getAllByList(listId, page, limit)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// GET /lists/:listId/cards/:id
cardRoutes.get('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })

  const result = await cardService.getById(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// POST /lists/:listId/cards
cardRoutes.post('/', async (c) => {
  const { listId } = listIdParamSchema.parse(c.req.param())
  const body = createCardSchema.parse(await c.req.json())

  const result = await cardService.create(listId, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data, 201)
})

// PATCH /lists/:listId/cards/:id
cardRoutes.patch('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })
  const body = updateCardSchema.parse(await c.req.json())

  const result = await cardService.update(id, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// PUT /lists/:listId/cards/:id/move
cardRoutes.put('/:id/move', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })
  const body = moveCardSchema.parse(await c.req.json())

  const result = await cardService.move(id, body)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, result.data)
})

// DELETE /lists/:listId/cards/:id
cardRoutes.delete('/:id', async (c) => {
  const { id } = idParamSchema.parse({ id: c.req.param('id') })

  const result = await cardService.delete(id)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, { message: 'Card deleted successfully' })
})

// PUT /lists/:listId/cards/reorder
cardRoutes.put('/reorder', async (c) => {
  const { listId } = listIdParamSchema.parse(c.req.param())
  const { cardIds } = reorderCardSchema.parse(await c.req.json())

  const result = await cardService.reorder(listId, cardIds)
  if (!result.ok) return sendError(c, result.error)

  return sendSuccess(c, { message: 'Cards reordered successfully' })
})

export { cardRoutes }
