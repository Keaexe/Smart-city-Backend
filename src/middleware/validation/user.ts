import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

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

/**
 * @openapi
 * components:
 *   parameters:
 *     SearchedName:
 *       name: searchedName
 *       in: query
 *       required: false
 *       allowEmptyValue: true
 *       description: Case-insensitive username search. Match all usernames containing the {name} paramater.
 *       schema:
 *         type: string
 *         maxLength: 50
 *         example: jo
 */
const userSearchValidator = vine.create(
  vine.object({
    searchedName: vine.string().trim().maxLength(NAME_MAX_LENGHT).optional(),
  }),
);

export const validateUserSearch = withValidation(async (req) => {
  await userSearchValidator.validate(req.query);
});

// Same as userId validator. Worth refactoring or delete later.
const historyIdValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1),
    })
);

export const validateHistoryId = withValidation(async (req) => {
    await historyIdValidator.validate(req.params);
});