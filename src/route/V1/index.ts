import { Router } from "express";
import softwareRouter from "./software.ts";
import userRouter from "./user.ts";
import loginRouter from "./login.ts";
import categoryRouter from "./category.ts";

const router = Router();

router.use("/software", softwareRouter);
router.use("/login", loginRouter);
router.use("/user", userRouter);
router.use("/category", categoryRouter);

export default router;
