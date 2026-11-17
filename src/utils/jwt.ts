import jsonwebtoken, {type SignOptions, type VerifyOptions } from "jsonwebtoken";
import { env } from "./env.ts";
import { type Authentication } from "../types/customTypes.ts";

const SECRET = env.SECRET;

export const verify = (token: string, options:VerifyOptions = {}) => {
  return jsonwebtoken.verify(token, SECRET, options);
}

export const sign = (payload: Authentication, options:SignOptions) => {
  return jsonwebtoken.sign(payload, SECRET, options)
}
