import { Router } from 'express';
import { admin, moderator } from '../../middleware/authentication/mustBe.ts';
import { userValidator, paginationValidator } from '../../middleware/validation.ts';
import {
  getUserById,
  addUser,
  getAllUsers,
  getMe,
  updateUser,
  deleteUser,
  updateUserRole,
  getUserHistory,
  getHistory,
  deleteHistoryItem,
  clearHistory
} from '../../controller/user.ts';
import { authJWT } from '../../middleware/identification/jwt.ts';

const router = Router();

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
 *       - $ref: "#/components/parameters/SearchedName"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserListResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '403':
 *         $ref: "#/components/responses/Forbidden"
 */
router.get("/", authJWT, admin, paginationValidator, userValidator.validateUserSearch, getAllUsers);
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

// Pretty sure that an history shouldn't be PACTH/UPDATE
// History is added through getSoftwareById
router.get("/history", authJWT, moderator, paginationValidator, userValidator.validateUserSearch, getHistory)

router.get("/me/history", authJWT, paginationValidator, getUserHistory);
router.delete("/me/history", authJWT, clearHistory);
// Only a user itself can delete its own history.
// Note that the history will be anonymous after the deletion of an user, since it is merged with the protected "DELETE" user account.
router.delete("/me/history/:id",authJWT, userValidator.validateHistoryId, deleteHistoryItem);
router.get("/:id/history", authJWT, moderator,  userValidator.validateUserId, paginationValidator, getUserHistory);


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
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 */
router.get("/:id", authJWT, userValidator.validateUserId, getUserById);
router.get("/:id/history", authJWT, moderator, userValidator.validateUserId, paginationValidator, getUserHistory);


/**
 * @openapi
 * /api/v1/user:
 *   post:
 *     tags: [Users]
 *     summary: Create a user account.
 *     description: Creates a user account with the user role and an initial score of zero.
 *     security: []
 *     requestBody:
 *       $ref: "#/components/requestBodies/CreateUserBody"
 *     responses:
 *       '201':
 *         $ref: "#/components/responses/UserCreatedResponse"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 */
router.post("/", userValidator.validateCreateUser, addUser);


/**
 * @openapi
 * /api/v1/user/me:
 *   patch:
 *     tags: [Users]
 *     summary: Update the current user's profile.
 *     description: Update the authenticated user's name and/or profile picture.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       $ref: "#/components/requestBodies/UpdateUserBody"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 *       '409':
 *         $ref: "#/components/responses/UserNameConflict"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 */
router.patch("/me", authJWT, userValidator.validateUpdateUser, updateUser);

/**
 * @openapi
 * /api/v1/user/{id}:
 *   patch:
 *     tags: [Users]
 *     summary: Update a user by its {id}.
 *     description: Partially updates a user's name and/or profile picture. Requires administrator privileges.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/UserId"
 *     requestBody:
 *       $ref: "#/components/requestBodies/UpdateUserBody"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '403':
 *         $ref: "#/components/responses/Forbidden"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 *       '409':
 *         $ref: "#/components/responses/UserNameConflict"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 */
router.patch("/:id", authJWT, admin, userValidator.validateUpdateUser, updateUser);

/**
 * @openapi
 * /api/v1/user/{id}/role:
 *   patch:
 *     tags: [Users]
 *     summary: Update a user's role.
 *     description: >
 *       Changes a user's role. Requires moderator privileges.
 *       Promotions to moderator require at least 50 points.
 *       Promotions to admin require at least 100 points.
 *       Demotions have no minimum score requirement.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/UserId"
 *     requestBody:
 *       $ref: "#/components/requestBodies/UpdateUserRoleBody"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserRoleUpdatedResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '403':
 *         $ref: "#/components/responses/Forbidden"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 *       '409':
 *         $ref: "#/components/responses/UserRoleConflict"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 */
router.patch("/:id/role", authJWT, moderator, userValidator.validateRole, updateUserRole);

router.delete("/me", authJWT, deleteUser);
/**
 * @openapi
 * /api/v1/user/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete a user by its {id}.
 *     description: Requires administrator privileges. Associated software and reviews are reassigned to the deleted-user account before deletion.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/UserId"
 *     responses:
 *       '200':
 *         $ref: "#/components/responses/UserDeletedResponse"
 *       '401':
 *         $ref: "#/components/responses/Unauthorized"
 *       '403':
 *         $ref: "#/components/responses/Forbidden"
 *       '404':
 *         $ref: "#/components/responses/UserNotFound"
 *       '409':
 *         $ref: "#/components/responses/UserDeletionConflict"
 *       '422':
 *         $ref: "#/components/responses/ValidationError"
 */
router.delete("/:id", authJWT, admin, userValidator.validateUserId, deleteUser);

export default router;
