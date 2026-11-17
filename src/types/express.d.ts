import { SessionData } from 'express-session';
import { Authentication } from './customTypes.ts';

// redeclare the Request type from express to have .val and .session fields
declare global {
  namespace Express {
    interface Request {
      val?: object;
      session?: Authentication;
    }
  }
}

export {};
