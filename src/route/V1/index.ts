import { Router } from "express";
import softwareRouter from "./software.ts";

const router = Router();

router.use("/software", softwareRouter);
router.use((req, res) => res.sendStatus(404));

export default router;
