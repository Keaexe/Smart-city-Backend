import "dotenv/config";

export const envToString = (envVar: string) : string => {
  if (process.env[envVar] === undefined) {
    throw Error("Environment variable is undefined");
  }
  return process.env[envVar];
}
