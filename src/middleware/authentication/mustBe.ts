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

// Moderateur et admin
export const moderator = (req: Request, res: Response, next: NextFunction): void => {
    const session = req.session;

    // utilisateur pas connecté
    if (!session) {
        res.sendStatus(401);
        return;
    }

    // connecté,mais un utilisateur standard n'est pas autorisé ici
         if (session.role === "user") {
        res.sendStatus(403); // connait identité, mais n'a pas,le droit
        return;
    }

    next();
};

// seulement admin
export const admin = (req: Request, res: Response, next: NextFunction): void => {
    const session = req.session;

    if (!session) {
        res.sendStatus(401);
        return;
    }

    if (session.role !== "admin") {
        res.sendStatus(403);
        return;
    }

    next();
};