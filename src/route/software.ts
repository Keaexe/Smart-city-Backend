import { Router } from "express";
import { getSoftwareByID } from "../controller/software";
import { validator } from "../middleware/validation/software";

const router = Router();

router.get("/:id", validator.get, getSoftwareByID);
