import { Router } from "express";
import { createSoftware, getAllSoftware, getSoftwareByID, updateSoftware } from "../../controller/software.ts";
import { softwareValidator } from "../../middleware/validation.ts";
import { softwareImages } from "../../middleware/saveImages.ts";

const router = Router();

router.get("/all", getAllSoftware);
router.get("/:id", softwareValidator.get, getSoftwareByID);
router.post("/", softwareImages, softwareValidator.create, createSoftware);
router.patch("/:id", softwareValidator.update, updateSoftware);

export default router;
