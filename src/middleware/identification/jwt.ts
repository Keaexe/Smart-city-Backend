import "dotenv/config";
import type { Request, Response, NextFunction } from "express";
import { verify } from "../../utils/jwt.ts";
import type { Authentication } from "../../types/customTypes.ts";
import jwt from "jsonwebtoken";
const {TokenExpiredError} = jwt;

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   responses:
 *     Unauthorized:
 *       description: Invalid or missing token.
 */

export const authJWT = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.get("Authorization");

    
    if (!authHeader) {
        return res.sendStatus(401);
    }

    const [method, token] = authHeader.split(" ");

    if ((method !== "Bearer") || !token) {
        return res.sendStatus(400);
    }

    try {
        const { id, role } = verify(token, {
            algorithms: ["HS256"]
        }) as Authentication;

        if (
            !Number.isSafeInteger(id) ||
            id < 1 ||
            !["user", "moderator", "admin"].includes(role)
        ) {
            return res.sendStatus(401);
        }

        req.session = { id, role };
    } catch (error) {
        if(error instanceof TokenExpiredError) return res.status(401).send("Expired token, please login again.")

        console.log(error);
        return res.sendStatus(500);
    }

    next();
};