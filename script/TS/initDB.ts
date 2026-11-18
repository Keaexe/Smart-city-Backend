import {readFileSync} from "node:fs";
import pg from "pg";
import { env } from "../../src/utils/env.js";

const pgPool = new pg.Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT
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
