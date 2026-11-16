import vine from '@vinejs/vine'

const getSchema = vine.object({
  id: vine.number()
})

export const validator = {
  get: vine.create(getSchema)
}
