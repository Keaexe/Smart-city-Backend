import {readFileSync} from "node:fs";
import pg from "pg";
import { envToString } from "../../utils/envToString.js";

const pgPool = new pg.Pool({
  user: envToString("DB_USER"),
  host: envToString("HOST"),
  database: envToString("DATABASE"),
  password: envToString("DB_PASSWORD"),
  port: Number(envToString("DB_PORT"))
});

const requests = readFileSync(
    './src/script/SQL/initDB.sql',
    {encoding: "utf-8"}
);


try {
    await pgPool.query(requests, []);
    console.log("done");
} catch (e) {
    console.error(e);
}
