import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

/**
 * @openapi
 * components:
 *   parameters:
 *     Page:
 *       name: page
 *       in: query
 *       description: Page number, starting at 1.
 *       required: false
 *       schema:
 *         type: integer
 *         minimum: 1
 *         default: 1
 *
 *     Limit:
 *       name: limit
 *       in: query
 *       description: Maximum number of items returned per page.
 *       required: false
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 100
 *         default: 10
 */
const paginationValidator = vine.create(
    vine.object({
        page: vine
            .number()
            .withoutDecimals()
            .min(1)
            .optional(),

        limit: vine
            .number()
            .withoutDecimals()
            .min(1)
            .max(100)
            .optional(),
    })
);

export const validatePagination = withValidation(async (req) => {
    await paginationValidator.validate(req.query);
});
