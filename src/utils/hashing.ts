import * as argon2 from "argon2";
import { env } from "./env.ts";

const pepper = Buffer.from(env.PEPPER);
export const cryptUtil = {
  hash: async (password: string) => {
    return await argon2.hash(password, {secret: pepper});
  },
  verify: async (hash:string, password:string) => {
    return await argon2.verify(hash, password, {secret: pepper });
  }
}
