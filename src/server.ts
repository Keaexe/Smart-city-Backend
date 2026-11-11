import express, { type Express, type Request, type Response } from 'express';

const app: Express = express();

app.get('/', (req: Request, res: Response) => {
  res.send('<p>Hello World</p>');
});

app.listen(3000);

console.log("Listening on http://localhost:" + 3000 +"/")