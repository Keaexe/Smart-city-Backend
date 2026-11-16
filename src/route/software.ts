import { Router } from "express";
import { createSoftware, getSoftwareByID, updateSoftware } from "../controller/software.js";
import { softwareValidator } from "../middleware/validation.js";

const router = Router();

router.get("/:id", softwareValidator.get, getSoftwareByID);
router.post("/", softwareValidator.create, createSoftware);
router.patch("/:id", softwareValidator.create, updateSoftware);

export default router;
