import { Router } from "express";
import { getSoftwareByID } from "../controller/software.js";
import { softwareValidator } from "../middleware/validation.js";

const router = Router();

router.get("/:id", softwareValidator.get, getSoftwareByID);

export default router;
