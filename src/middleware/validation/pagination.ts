import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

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
