import { createSoftValidation, getSoftValidation, updateSoftValidation } from "./validation/software.ts";
import {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validateLogin,
  validateRole} from "./validation/user.ts";
import { validatePagination } from "./validation/pagination.ts";

// if 'e' has a field named message (typescript is being annoying here)
function errorMessage(e: unknown): string {
  return typeof e === "object" && e !== null && "message" in e ? String(e.message) : "Invalid request";
}

export const softwareValidator = {
  get: getSoftValidation,
  update: updateSoftValidation,
  create: createSoftValidation
};

export const userValidator = {
  validateCreateUser,
  validateUpdateUser,
  validateId: validateUserId,
  validateRole
}

export const paginationValidator = validatePagination;

export const loginValidator = {
  validateLogin
}
