import { type Request, type Response, type NextFunction } from "express";

/**
 * @openapi
 * components:
 *   responses:
 *     mustBeUser:
 *       description: Must be connected.
 */

export const user = (req : Request, res : Response, next : NextFunction): void => {
    const session = req.session;

    // User isn't connected
    if (!session) {
        res.sendStatus(401);
        return;
    }

    // All connected users have access to this level of privilege.
    next();
};