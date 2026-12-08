import "dotenv/config";

const envToString = (envVar: string) : string => {
  if (process.env[envVar] === undefined) {
    throw Error("Environment variable is undefined");
  }
  return process.env[envVar];
}

export const env = {
  PEPPER: envToString("PEPPER"),
  PORT: envToString("PORT"),
  SECRET: envToString("SECRET"),
  HOST: envToString("HOST"),
  DB_HOST: envToString("DB_HOST"),
  DB_USER: envToString("DB_USER"),
  DB_URL: envToString("DB_URL"),
  DB_NAME: envToString("DB_NAME"),
  DB_PASSWORD: envToString("DB_PASSWORD"),
  DB_PORT: Number(envToString("DB_PORT")),
  CORS_ORIGIN: envToString("CORS_ORIGIN")
}
