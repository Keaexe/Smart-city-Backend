import vine from '@vinejs/vine'
import { withValidation } from './util.ts';

const getValidator = vine.create(vine.object({
  id: vine.number().positive().withoutDecimals()
}));

const createValidator = vine.create(vine.object({
  software: vine.number().positive().withoutDecimals().optional(),
  name: vine.string().optional(),
  long_description: vine.string().optional(),
  short_description: vine.string().optional(),
  is_open: vine.boolean().optional(),
}));

const updateValidator = vine.create(vine.object({
  name: vine.string().optional(),
  long_description: vine.string().optional(),
  short_description: vine.string().optional(),
  is_open: vine.boolean().optional()
}));

export const getSoftValidation = withValidation(
  async (req) => { req.val = await getValidator.validate(req.params) }
);
export const createSoftValidation = withValidation(
  async (req) => { req.val = await createValidator.validate(req.body ?? {}) }
);
export const updateSoftValidation = withValidation(
  async (req) => { req.val = await updateValidator.validate(req.body ?? {}) }
);
