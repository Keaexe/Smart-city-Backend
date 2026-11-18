import { Router } from "express";
import routeV1 from "./V1/index.ts";

const router = Router();

router.use("/API/V1", routeV1);
router.use((req, res) => res.sendStatus(404));

export default router;
