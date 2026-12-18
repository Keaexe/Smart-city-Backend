import vine, { ValidationError } from "@vinejs/vine";
import type { Request, RequestHandler } from "express";

const idSchema = vine.create(
    vine.object({
        id: vine.number().withoutDecimals().min(1)
    })
);

// la liste complète des catégories du logiciel (peut être vide pour tout retirer)
const setSchema = vine.create(
    vine.object({
        categories: vine.array(vine.number().withoutDecimals().min(1)).distinct()
    })
);

function withValidation(action: (req: Request) => Promise<void>): RequestHandler {
    return async (req, res, next) => {
        try {
            await action(req);
        } catch (error) {
            if (error instanceof ValidationError) {
                res.status(error.status).json({ errors: error.messages });
            } else {
                console.error(error);
                res.sendStatus(500);
            }
            return;
        }
        next();
    };
}

export const validateId = withValidation(async (req) => { await idSchema.validate(req.params); });
export const validateSetCategories = withValidation(async (req) => { req.body = await setSchema.validate(req.body); });