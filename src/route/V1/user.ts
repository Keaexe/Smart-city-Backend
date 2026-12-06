import { Router } from 'express';
import { admin, moderator } from '../../middleware/authentication/mustBe.ts';
import { userValidator, paginationValidator } from '../../middleware/validation.ts';
import { getUserById, addUser, getAllUsers, getMe, updateUser, deleteUser, updateUserRole, getUserHistory } from '../../controller/user.ts';
import { authJWT } from '../../middleware/identification/jwt.ts';

const router = Router();

// TODO : add the moderator/admin perms middleware.

/**
 * @openapi
 * /api/v1/user:
 *   get:
 *     tags: [Users]
 *     summary: Get all users.
 *     description: Returns a paginated list of users ordered by ascending ID. Requires administrator privileges.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/Page"
 *       - $ref: "#/components/parameters/Limit"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserListResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '403':
 *         $ref: "#/components/responses/Forbidden"
 */
router.get("/", authJWT, admin, paginationValidator.validatePagination, getAllUsers);
/**
 * @openapi
 * /api/v1/user/me:
 *   get:
 *     tags: [Users]
 *     summary: Get the current user data.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 */
router.get("/me", authJWT, getMe);
router.get("/me/history", authJWT, getUserHistory);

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
router.get("/:id", authJWT, userValidator.validateUserId, getUserById);
router.get("/:id/history", moderator, authJWT, userValidator.validateUserId, paginationValidator.validatePagination, getUserHistory);

router.post("/", userValidator.validateCreateUser, addUser);

router.patch("/me", authJWT, userValidator.validateUpdateUser, updateUser);
router.patch("/:id", authJWT, admin, userValidator.validateUpdateUser, updateUser);
router.patch("/:id/role", moderator, authJWT, userValidator.validateRole, updateUserRole);

router.delete("/me", authJWT, deleteUser);
router.delete("/:id", admin, authJWT, userValidator.validateUserId, deleteUser);

export default router;