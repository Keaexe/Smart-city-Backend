import { Router } from 'express';
import { user } from '../../middleware/authentication/mustBe.ts';
import { userValidator, paginationValidator } from '../../middleware/validation.ts';
import { getUserById, addUser, getAllUsers, getMe, updateUser, deleteUser, updateUserRole } from '../../controller/user.ts';
import { authJWT } from '../../middleware/identification/jwt.ts';

const router = Router();

// TODO : add the moderator/admin perms middleware.

// Moderator
// get("/")
// patch("/")
// Admin
// delete("/:id")

router.get("/", authJWT, paginationValidator.validatePagination, getAllUsers);
router.get("/me", authJWT, user, getMe);
router.get("/:id", authJWT, userValidator.validateUserId, getUserById);

router.post("/", userValidator.validateCreateUser, addUser);

router.patch("/me", authJWT, user, userValidator.validateUpdateUser, updateUser);
router.patch("/:id", authJWT, userValidator.validateUpdateUser, updateUser);
router.patch("/:id/role", authJWT, userValidator.validateRole,updateUserRole);

router.delete("/me", authJWT, user, deleteUser);
router.delete("/:id", authJWT, userValidator.validateUserId, deleteUser);

export default router;