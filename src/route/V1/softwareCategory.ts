import { Router } from "express";

import { authJWT } from "../../middleware/identification/jwt.ts";
import { moderator } from "../../middleware/authentication/mustBe.ts";
import { softwareCategoryValidator } from "../../middleware/validation.ts";

import {
    getCategoriesOfSoftware,
    setCategoriesOfSoftware,
    getSoftwareOfCategory
} from "../../controller/softwareCategory.ts";

const router = Router();

// public : voir les catégories d'un logiciel / les logiciels d'une catégorie
router.get("/software/:id/category",
    softwareCategoryValidator.validateId,
    getCategoriesOfSoftware);

router.get("/category/:id/software",
    softwareCategoryValidator.validateId,
    getSoftwareOfCategory);

// modérateur et admin : définir les catégories d'un logiciel
router.put("/software/:id/category",
    authJWT, moderator,
    softwareCategoryValidator.validateId,
    softwareCategoryValidator.validateSetCategories,
    setCategoriesOfSoftware);

export default router;