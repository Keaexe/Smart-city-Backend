import { SessionData } from 'express-session';
import { Authentication } from './customTypes.ts';

declare global {
  namespace Express {
    interface Request {
      val?: object;
      session?: Authentication; // Or your custom Session interface
    }
  }
}

export {}; // Ensures this file is treated as a module
