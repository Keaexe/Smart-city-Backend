import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100; // meme limite dans la bd

/**
 * @openapi
 * components:
 *   parameters:
 *     CategoryId:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         minimum: 1
 */
// id dans l'url : /category/3 (exemple)
// on vérifie que l'id present dans url est un nombre entier superieur ou egale a 1 pour qu'il correspond a un id valide
const categoryIdValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1)
    })
);


/**
 * @openapi
 * components:
 *   schemas:
 *     CreateCategoryInput:
 *       type: object
 *       required: [name]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *           description: Category name.
 *           example: Design
 *         icon:
 *          type: string
 *          format: binary
 * 
 *   requestBodies:
 *     CreateCategoryBody:
 *       description: Create a category from its name.
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: "#/components/schemas/CreateCategoryInput"
 */
// creation : verifie que le nom de la nouvelle catgorie est obligatoire et valide
const createCategoryValidator = vine.create(
    vine.object({
        name: vine.string().trim().minLength(NAME_MIN_LENGTH).maxLength(NAME_MAX_LENGTH)
    })
);

// modification : on verifie le nom s'il est fourni car user peut modifier l'icon sans le nom
const updateCategoryValidator = vine.create(
    vine.object({
        name: vine.string().trim().minLength(NAME_MIN_LENGTH).maxLength(NAME_MAX_LENGTH).optional()
    })
);

// on creer un middleware qui recupere les parametres de url et verifie l'identifiant de la categorie qui respecte les regles avant
export const validateCategoryId = withValidation(async (req) => {
    await categoryIdValidator.validate(req.params);
});
//on creer un middleware qui verifie les donnees envoyees  lors de la creation d'une categorie
export const validateCreateCategory = withValidation(async (req) => {
    req.body = await createCategoryValidator.validate(req.body);
});
// on creer un middleware qui verifie les donnees envoyees lors de la modificationd'une categorie, si seule icone ok pour le nom reste le meme
export const validateUpdateCategory = withValidation(async (req) => {
    req.body = await updateCategoryValidator.validate(req.body);
});