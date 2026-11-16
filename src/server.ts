import express, { type Express, type Request, type Response } from 'express';
import router from './route';

const PORT = 3000;

const app: Express = express();

app.use(express.json);
app.use(router);

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/`));
