import { Router } from "express";
import softwareRouter from "./software.ts";

const router = Router();

router.use("/software", softwareRouter);

export default router;
