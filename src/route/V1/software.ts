import { Router } from "express";
import { createSoftware, getSoftwareByID, updateSoftware } from "../../controller/software.ts";
import { softwareValidator } from "../../middleware/validation.ts";

const router = Router();

router.get("/:id", softwareValidator.get, getSoftwareByID);
router.post("/", softwareValidator.create, createSoftware);
router.patch("/:id", softwareValidator.update, updateSoftware);

export default router;
