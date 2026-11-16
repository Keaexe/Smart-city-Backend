import express, { type Express } from 'express';
import router from './route/index.js';

const PORT = 3001;

const app: Express = express();

app.use(express.json());
app.use(router);

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/`));
