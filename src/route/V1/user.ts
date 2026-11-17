import Router from 'express';

const router = Router();

router.get("/", authJWT, modo, getAllUsers)
router.get("/me", authJWT, user, getUser);
router.get("/:id", authJWT, user, getUser);

router.post("/", userValidation,createUser);

router.patch("/", authJWT, modo, userValidation, updateUser);
router.patch("/me", authJWT, user, userValidation, updateUser);

router.delete("/me", authJWT, user, deleteUser);
router.delete("/:id", authJWT, admin, deleteUser);

export default router;