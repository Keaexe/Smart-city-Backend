import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

/**
 * @openapi
 * components:
 *   schemas:
 *     Pagination:
 *       type: object
 *       required: [page, limit, total, totalPages]
 *       properties:
 *         page:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *         limit:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 10
 *         total:
 *           type: integer
 *           minimum: 0
 *           description: Total number of items across all pages.
 *           example: 42
 *         totalPages:
 *           type: integer
 *           minimum: 0
 *           description: Total number of pages.
 *           example: 5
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
