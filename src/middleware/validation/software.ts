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

export const validator = {
  get: vine.create(getSchema),
  create: vine.create(createSchema)
}
