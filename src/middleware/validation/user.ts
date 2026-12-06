import vine, { ValidationError } from "@vinejs/vine";
import type { Request, Response, RequestHandler } from "express";

const NAME_MAX_LENGHT = 50;
const NAME_MIN_LENGHT = 3;
const PASSWORD_MIN_LENGHT = 4;
const PASSWORD_MAX_LENGHT = 128;

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateUserInput:
 *       type: object
 *       required: [name, password]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *           description: User name. Leading and trailing whitespace is removed.
 *           example: Alice
 *         password:
 *           type: string
 *           format: password
 *           writeOnly: true
 *           minLength: 4
 *           maxLength: 128
 *           description: Password used to authenticate the user.
 *           example: example-password
 * 
 *   requestBodies:
 *     CreateUserBody:
 *       description: Credentials used to create a user account.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateUserInput"
 */
const createUserValidator = vine.create(
    vine.object({
        name: vine.string().trim().minLength(NAME_MIN_LENGHT).maxLength(NAME_MAX_LENGHT),
        password: vine.string().minLength(PASSWORD_MIN_LENGHT).maxLength(PASSWORD_MAX_LENGHT),
    })
);

export const validateCreateUser = withValidation(async (req) => {
    req.body = await createUserValidator.validate(req.body);
});

/**
 * @openapi
 * components:
 *   schemas:
 *     UpdateUserInput:
 *       type: object
 *       description: At least one of name or profile_picture_path must be provided.
 *       anyOf:
 *         - required: [name]
 *         - required: [profile_picture_path]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *           description: New user name. Leading and trailing whitespace is removed.
 *           example: Alice
 *         profile_picture_path:
 *           type: string
 *           format: uri
 *           nullable: true
 *           description: New profile picture URL. Set to null to remove the picture. Omit to keep the current picture.
 *
 *   requestBodies:
 *     UpdateUserBody:
 *       description: User information to update.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateUserInput"
 */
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


/**
 * @openapi
 * components:
 *   schemas:
 *     UpdateUserRoleInput:
 *       type: object
 *       required: [role]
 *       properties:
 *         role:
 *           type: string
 *           enum:
 *            - user
 *            - moderator
 *            - admin
 *           description: Role to assign to the user.
 *           example: moderator
 *
 *   requestBodies:
 *     UpdateUserRoleBody:
 *       description: New role to assign to the user.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateUserRoleInput"
 */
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

/**
 * @openapi
 * components:
 *   responses:
 *     ValidationError:
 *       description: Invalid parameters or values.
 */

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
