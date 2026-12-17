import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

const COMMENT_MAX_LENGTH = 1000;
// Pas de MIN_LENGTH car comment est facultatif

// Vérifie que l'id dans l'URL est un entier positif
const reviewIdValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1),
    })
);

export const validateReviewId = withValidation(async (req) => {
    await reviewIdValidator.validate(req.params);
});

const createReviewValidator = vine.create(
    vine.object({
        software: vine.number().withoutDecimals().min(1),
        stars_count: vine.number().min(0.5).max(5),
        //on peut mettre des nombres décimaux d'étoiles
        comment: vine.string().trim().maxLength(COMMENT_MAX_LENGTH).optional(),
        //.optional() permet d'accepter un champ commentaire absent
    })
);

export const validateCreateReview = withValidation(async (req) => {
    req.body = await createReviewValidator.validate(req.body);
});

// Modification : la note obligatoire et le commentaire facultatif.
const updateReviewValidator = vine.create(
    vine.object({
        stars_count: vine
            .number()
            .min(0.5)
            .max(5),
        comment: vine
            .string()
            .trim()
            .maxLength(COMMENT_MAX_LENGTH)
            .optional(),
    })
);

export const validateUpdateReview = withValidation(async (req) => {
    req.body = await updateReviewValidator.validate(req.body);
});

const reviewFiltersValidator = vine.create(
    vine.object({
        page: vine.number().withoutDecimals().min(1).optional(),
        limit: vine.number().withoutDecimals().min(1).max(100).optional(),
    })
);

export const validateReviewFilters = withValidation(async (req) => {
    await reviewFiltersValidator.validate(req.query);
});

// Classement alternatives (bonus) : pagination
const rankingValidator = vine.create(
    vine.object({
        page: vine.number().withoutDecimals().min(1).optional(),
        limit: vine.number().withoutDecimals().min(1).max(100).optional(),
    })
);

export const validateRanking = withValidation(async (req) => {
    await rankingValidator.validate(req.query);
});
