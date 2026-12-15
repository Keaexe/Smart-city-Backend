import { Router } from "express";
import { authJWT } from "../../middleware/identification/jwt.ts";
import { admin } from "../../middleware/authentication/mustBe.ts";
import { alternativeValidator, paginationValidator } from "../../middleware/validation.ts";
import {
    getAllAlternatives,
    getAlternativeById,
    createAlternative,
    updateAlternative,
    deleteAlternative
} from "../../controller/alternative.ts";

const router = Router();

// route publique
router.get("/", paginationValidator, getAllAlternatives);
router.get("/:id", alternativeValidator.validateAlternativeId, getAlternativeById);

// seul admin gere les donneés
router.post("/", authJWT, admin, alternativeValidator.validateCreateAlternative, createAlternative);
router.patch("/:id", authJWT, admin, alternativeValidator.validateAlternativeId, alternativeValidator.validateUpdateAlternative, updateAlternative);
router.delete("/:id", authJWT, admin, alternativeValidator.validateAlternativeId, deleteAlternative);

export default router;