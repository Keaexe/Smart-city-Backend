import { Router } from 'express';
import { user } from '../../middleware/authentication/mustBe.ts';
import { userValidator, paginationValidator } from '../../middleware/validation.ts';
import { getUserById, addUser, getAllUsers, getMe, updateUser, deleteUser, updateUserRole, getUserHistory } from '../../controller/user.ts';
import { authJWT } from '../../middleware/identification/jwt.ts';

const router = Router();

// TODO : add the moderator/admin perms middleware.

router.get("/", authJWT, paginationValidator.validatePagination, getAllUsers);
router.get("/me", authJWT, user, getMe);
router.get("/me/history", authJWT, user, getUserHistory);

/**
 * @openapi
 * /api/v1/user/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get an user by its {id}.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/UserId"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserResponse"
 *       '400':
 *         $ref: "#/components/responses/ValidationError"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 */
router.get("/:id", authJWT, userValidator.validateId, getUserById);
router.get("/:id/history", authJWT, userValidator.validateId, paginationValidator.validatePagination, getUserHistory);

router.post("/", userValidator.validateCreateUser, addUser);

router.patch("/me", authJWT, user, userValidator.validateUpdateUser, updateUser);
router.patch("/:id", authJWT, userValidator.validateUpdateUser, updateUser);
router.patch("/:id/role", authJWT, userValidator.validateRole, updateUserRole);

router.delete("/me", authJWT, user, deleteUser);
router.delete("/:id", authJWT, userValidator.validateId, deleteUser);

export default router;