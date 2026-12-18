import { Router } from "express";
import softwareRouter from "./software.ts";
import userRouter from "./user.ts";
import loginRouter from "./login.ts";
import alternativeRouter from "./alternative.ts";
import categoryRouter from "./category.ts";
import reviewRouter from "./review.ts";


const router = Router();

router.use("/software", softwareRouter);
router.use("/login", loginRouter);
router.use("/user", userRouter);


router.use("/alternative", alternativeRouter);

router.use("/category", categoryRouter);


router.use("/alternative", alternativeRouter);
router.use("/category", categoryRouter);
router.use("/review", reviewRouter);


export default router;
