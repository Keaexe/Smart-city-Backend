import express, { type Express, type Request, type Response } from 'express';

const PORT = 3000;

const app: Express = express();

app.get('/', (req: Request, res: Response) => {
  res.send('<p>Hello World</p>');
});

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/`));
