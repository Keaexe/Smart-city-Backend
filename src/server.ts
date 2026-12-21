import express, { type Express } from 'express';
import cors from 'cors';
import { logger } from './middleware/monitoring/logger.ts';
import router from './route/index.ts';

import { env } from './utils/env.ts';

const PORT = env.PORT;
const HOST = env.HOST;

const app: Express = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use("/logs", logger);
app.use(express.json());

app.use("/images", express.static("images"));
app.use(router);



app.listen(Number(PORT), HOST, () => { console.log(`Listening on http://${HOST}:${PORT}/`) });
