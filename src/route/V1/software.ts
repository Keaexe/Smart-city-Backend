import { Router } from "express";
import { createSoftware, getAllSoftware, getSoftwareByID, updateSoftware } from "../../controller/software.ts";
import { paginationValidator, softwareValidator } from "../../middleware/validation.ts";
import { multerErrorHandling, saveSoftwareImages } from "../../middleware/saveImages.ts";

const router = Router();

router.get("/all", paginationValidator, getAllSoftware);
router.get("/:id", softwareValidator.get, getSoftwareByID);
router.post("/", saveSoftwareImages, multerErrorHandling, softwareValidator.create, createSoftware);
router.patch("/:id", softwareValidator.get, softwareValidator.update, updateSoftware);

export default router;
