import { Router } from "express";
import { createDraft, deleteDraft, deleteSoftware, getDraftByID, getSoftwareByID, searchSoftware, updateDraft } from "../../controller/software.ts";
import { paginationValidator, softwareValidator } from "../../middleware/validation.ts";
import { multerErrorHandling, saveSoftwareImages } from "../../middleware/saveImages.ts";
import { authJWT } from "../../middleware/identification/jwt.ts";
import { moderator } from "../../middleware/authentication/mustBe.ts";

const router = Router();

router.get("/search", paginationValidator, searchSoftware);
router.post("/", authJWT, saveSoftwareImages, multerErrorHandling, softwareValidator.create, createDraft);

router.get("/draft/:id", authJWT, softwareValidator.get, getDraftByID);
router.patch("/draft/:id", authJWT, saveSoftwareImages, multerErrorHandling, softwareValidator.get, softwareValidator.update, updateDraft);
router.delete("/draft/:id", authJWT, softwareValidator.get, deleteDraft);

router.get("/:id", authJWT, softwareValidator.get, getSoftwareByID);
router.delete("/:id", authJWT, moderator, softwareValidator.get, deleteSoftware);

export default router;
