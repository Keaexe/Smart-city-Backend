import { type NextFunction, type Request, type Response } from "express";
import { validator as softVal } from "./validation/software.ts";
import {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validatePagination,
  validateLogin,
  validateRole} from "./validation/user.ts";
import multer from "multer";

export const softwareValidator = {
  get: async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.val = await softVal.get.validate(req.params);
      next();
    } catch (e) {
      res.status(400);
      // if 'e' has a field named message (typescript is being annoying here)
      if (typeof e === "object" && e !== null && "message" in e) {
        res.send(e.message);
      }
    }
  },
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.val = await softVal.create.validate(req.body);
      next();
    } catch (e) {
      res.status(400);
      if (typeof e === "object" && e !== null && "message" in e) {
        res.send(e.message);
      }
    }
  },
  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.val = await softVal.update.validate(req.params);
      next();
    } catch (e) {
      res.status(400);
      if (typeof e === "object" && e !== null && "message" in e) {
        res.send(e.message);
      }
    }
  }
}

export const userValidator = {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validateRole
}

export const paginationValidator = {
  validatePagination
}

export const loginValidator = {
  validateLogin
}
