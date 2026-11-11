import jsonwebtoken, { SignOptions, VerifyOptions } from "jsonwebtoken";
import { envToString } from "./envToString.js";

export type Authentication = {
  id: number,
  status: "user" | "moderator" | "admin"
}

const SECRET = envToString("SECRET");

export const verify = (token: string, options:VerifyOptions = {}) => {
  return jsonwebtoken.verify(token, SECRET, options);
}

export const sign = (payload: Authentication, options:SignOptions) => {
  return jsonwebtoken.sign(payload, SECRET, options)
}
