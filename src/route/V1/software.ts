import { Router } from "express";
import { createSoftware, getAllSoftware, getSoftwareByID, updateSoftware } from "../../controller/software.ts";
import { paginationValidator, softwareValidator } from "../../middleware/validation.ts";
import { multerErrorHandling, saveSoftwareImages } from "../../middleware/saveImages.ts";
import { authJWT } from "../../middleware/identification/jwt.ts";

const router = Router();

router.get("/all", paginationValidator, getAllSoftware);
router.get("/:id", softwareValidator.get, getSoftwareByID);
router.post("/", authJWT, saveSoftwareImages, multerErrorHandling, softwareValidator.create, createSoftware);
router.patch("/:id", authJWT, saveSoftwareImages, multerErrorHandling, softwareValidator.get, softwareValidator.update, updateSoftware);

export default router;
