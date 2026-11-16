import { NextFunction, Request, Response } from "express";
import { validator as softVal } from "./validation/software.js";

// TO DO
export const softwareValidator = {
  get: async (req: Request, res: Response, next: NextFunction) => {
    try {
      // not modifying req because it is not authorized by typescript
      await softVal.get.validate(req.params);
      next();
    } catch (e) {
      res.status(400);
      // if 'e' has a field named message (typescript is being annoying here)
      if (typeof e === "object" && e !== null && "message" in e) {
        res.send(e.message);
      }
    }
  }
}
