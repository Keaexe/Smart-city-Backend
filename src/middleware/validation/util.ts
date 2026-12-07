import { ValidationError } from "@vinejs/vine";
import type { Request, RequestHandler } from "express";

// Helper function
type ValidationAction = (
    req: Request
) => Promise<void>;

/**
 * @openapi
 * components:
 *   responses:
 *     ValidationError:
 *       description: Invalid parameters or values.
 */
export function withValidation(action: ValidationAction): RequestHandler {
    return async (req, res, next): Promise<void> => {
        try {
            await action(req);
        } catch (error) {
            if (error instanceof ValidationError) {
                res.status(error.status).json({
                    errors: error.messages,
                });
            }else{
                console.error(error);
                res.sendStatus(500);
            }
            return;
        }
        next();
    };
}
