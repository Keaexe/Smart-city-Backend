import { Router, type Request, type Response } from "express";
import routeV1 from "./V1/index.ts";

const router = Router();

router.use("/API/V1", routeV1);
router.use((req: Request, res: Response) =>{
    console.warn("Unusual API route has been try :\n PATH : "+ req.route) 
    res.sendStatus(404)}
);

export default router;
