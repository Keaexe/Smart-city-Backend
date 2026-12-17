import { validateCategoryId, validateCreateCategory, validateUpdateCategory } from "./validation/category.ts";
import { createSoftValidation, getSoftValidation, updateSoftValidation } from "./validation/software.ts";
import {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validateLogin,
  validateRole,
  validateUserSearch} from "./validation/user.ts";
import { validatePagination } from "./validation/pagination.ts";

export const softwareValidator = {
  get: getSoftValidation,
  update: updateSoftValidation,
  create: createSoftValidation
};
import {
  validateAlternativeId,
  validateCreateAlternative,
  validateUpdateAlternative
} from "./validation/alternative.ts";

import {
  validateReviewId,
  validateCreateReview,
  validateUpdateReview,
  validateRanking } from "./validation/review.ts";

export const alternativeValidator = {
  validateAlternativeId,
  validateCreateAlternative,
  validateUpdateAlternative
};

export const userValidator = {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validateRole,
  validateUserSearch
}
export const categoryValidator = {
  validateCategoryId,
  validateCreateCategory,
  validateUpdateCategory
};

export const reviewValidator = {
  id: validateReviewId,
  create: validateCreateReview,
  update: validateUpdateReview,
  ranking: validateRanking
}

export const paginationValidator = validatePagination;

export const loginValidator = {
  validateLogin
}

