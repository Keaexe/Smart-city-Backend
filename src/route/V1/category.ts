import { Router } from "express";
import { authJWT } from "../../middleware/identification/jwt.ts";
import { admin } from "../../middleware/authentication/mustBe.ts";
import { categoryValidator, paginationValidator } from "../../middleware/validation.ts";
import { multerErrorHandling, saveCategoryIcon } from "../../middleware/saveImages.ts";
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from "../../controller/category.ts"; // Importe les diff elements pour creer les routes, verifier l'identité, droit des users.
// valider les donnees reçues, gerer les images,appele les fonctions du controleur des categories.

const router = Router(); // creation un routeur (regrouper et organiser toutes les routes liées aux catégories

// routes publiques ( permet aux users de consulter les categorie)
router.get("/",
    paginationValidator,
    getAllCategories); //recupere liste des categories avec pagination
/**
 * @openapi
 * /api/v1/category/{id}:
 *   get:
 *     tags: [Categories]
 *     summary: Get an user by its {id}.
 *     parameters:
 *       - $ref: "#/components/parameters/CategoryId"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/CategoryResponse"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '404':
 *         $ref: "#/components/responses/CategoryNotFound"
 */
router.get("/:id",
    categoryValidator.validateCategoryId,
    getCategoryById); // recupere une categorie precise grace a son identifiant.
// validator ( verifient que les parametres sont corrects)

// admin
router.post("/",
    authJWT,
    admin,
    saveCategoryIcon,
    multerErrorHandling,
    categoryValidator.validateCreateCategory,
    createCategory); // permet a admin de creer une nouvelle categorie 1:verifier identité avec jwt et ses droits 2: gere l'envoie de icon 3: verifie eventuels erreurs (image) 4: valide

router.patch("/:id",
    authJWT,
    admin,
    saveCategoryIcon,
    multerErrorHandling,
    categoryValidator.validateCategoryId,
    categoryValidator.validateUpdateCategory,
    updateCategory); // permet a admin de modifier une categorie existante (avec verification)

router.delete("/:id",
    authJWT,
    admin,
    categoryValidator.validateCategoryId,
    deleteCategory); // permet a admin de supprimer une categorie (avec verification)

export default router; // exporte la route