import vine from '@vinejs/vine'

const getSchema = vine.object({
  id: vine.number()
})

const createSchema = vine.object({
  name: vine.string(),
  long_description: vine.string(),
  short_description: vine.string(),
  is_open: vine.boolean()
})

const updateSchema = vine.object({
  name: vine.string().optional(),
  long_description: vine.string().optional(),
  short_description: vine.string().optional(),
  is_open: vine.boolean().optional()
})

export const validator = {
  get: vine.create(getSchema),
  create: vine.create(createSchema),
  update: vine.create(updateSchema)
}
