import vine, { ValidationError } from "@vinejs/vine";
import type { Request, Response, RequestHandler } from "express";

const NAME_MAX_LENGHT = 50;
const NAME_MIN_LENGHT = 3;
const PASSWORD_MIN_LENGHT = 4;
const PASSWORD_MAX_LENGHT = 128;

const createUserValidator = vine.create(
    vine.object({
        name: vine.string().trim().minLength(NAME_MIN_LENGHT).maxLength(NAME_MAX_LENGHT),
        password: vine.string().minLength(PASSWORD_MIN_LENGHT).maxLength(PASSWORD_MAX_LENGHT),
    })
);

export const validateCreateUser = withValidation(async (req) => {
    req.body = await createUserValidator.validate(req.body);
});


// profile_picture_path update behavior : Deleted if null, dont change if not present.
const updateUserValidator = vine.create(
    vine.object({
        name: vine
            .string()
            .trim()
            .minLength(NAME_MIN_LENGHT)
            .maxLength(NAME_MAX_LENGHT)
            .optional()
            .requiredWhen((field) => {
                return field.parent.profile_picture_path === undefined;
            }),
        profile_picture_path: vine
            .string()
            .trim()
            .url()
            .nullable()
            .optional()
            .requiredIfMissing(["name"])
            
    })
);

export const validateUpdateUser = withValidation(async (req) => {
    const data = await updateUserValidator.validate(req.body);

    req.body = data;
});

/**
 * @openapi
 * components:
 *   parameters:
 *     UserId:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 *
 *   responses:
 *     ValidationError:
 *       description: Invalid parameters.
 */
const userIdValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1),
    })
);

export const validateUserId = withValidation(async (req) => {
    await userIdValidator.validate(req.params);
});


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

// Even if loginValidator and createUserValidator are the same right now,
// it is most likely that one of them would change as soon as user creation infos increase.
const loginValidator = vine.create(
    vine.object({
        name: vine.string().trim().minLength(NAME_MIN_LENGHT).maxLength(NAME_MAX_LENGHT),
        password: vine.string().minLength(PASSWORD_MIN_LENGHT).maxLength(PASSWORD_MAX_LENGHT),            
    })
)

export const validateLogin = withValidation(async (req) => {
    req.body = await loginValidator.validate(req.body);
})

export const roleValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1),
        role: vine.string().in(["user", "moderator", "admin"])
    })
)

export const validateRole = withValidation(async (req) => {

        const data = {
            id: req.params.id,
            role: req.body.role
        }
        await roleValidator.validate(data);

})

// Helper function
type ValidationAction = (
    req: Request
) => Promise<void>;

function withValidation(action: ValidationAction): RequestHandler {
    return async (req, res, next): Promise<void> => {
        try {
            await action(req);
        } catch (error) {
            if (error instanceof ValidationError) {
                res.status(error.status).json({
                    errors: error.messages,
                });
            }else{
                console.error(error);
                res.sendStatus(500);
            }
            return;
        }
        next();
    };
}
