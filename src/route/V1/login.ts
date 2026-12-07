import { Router } from "express";
import { loginValidator } from "../../middleware/validation.ts";
import { login } from "../../controller/login.ts";

const router = Router();

router.post("/login", loginValidator.validateLogin, login)

export default router;