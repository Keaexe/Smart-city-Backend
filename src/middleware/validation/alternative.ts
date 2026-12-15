import vine from "@vinejs/vine";
import { withValidation } from "./util.ts";

// un id dans url : /alternative/3
const alternativeIdValidator = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1)
    })
);

// creation : le logiciel payant et son alternative sont obligatoire
const createAlternativeValidator = vine.create(
    vine.object({
        closed_soft: vine.number().withoutDecimals().min(1),
        alternative: vine.number().withoutDecimals().min(1)
    })
);

// modification : on peut changer seulement un d'entre eux
const updateAlternativeValidator = vine.create(
    vine.object({
        closed_soft: vine.number().withoutDecimals().min(1).optional(),
        alternative: vine.number().withoutDecimals().min(1).optional()
    })
);

export const validateAlternativeId = withValidation(async (req) => {
    await alternativeIdValidator.validate(req.params);
});


export const validateCreateAlternative = withValidation(async (req) => {
    req.body = await createAlternativeValidator.validate(req.body);
});

export const validateUpdateAlternative = withValidation(async (req) => {
    req.body = await updateAlternativeValidator.validate(req.body);
});