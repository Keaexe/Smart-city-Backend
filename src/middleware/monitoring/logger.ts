import { env } from "../../utils/env.ts";
import errsole from "errsole";
import ErrsolePostgres from "errsole-postgres";

//Docs : https://github.com/errsole/errsole.js/blob/master/docs/postgresql-storage.md

const connectionString = env.DB_URL;

if (!connectionString) {
    throw new Error("DB_URL is required");
}

errsole.initialize({
    storage: new ErrsolePostgres({
        connectionString,
    }),
    appName: "SwitchOpen",
    port: 8001,
});

export const logger = errsole.expressProxyMiddleware();