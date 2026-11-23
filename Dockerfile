FROM node:24-slim

WORKDIR /app

COPY package*.json ./
# it's like npm install but cleaner and that needs package.json (ci = CleanInstall)
RUN npm ci

COPY . .
# placeholder value for DB_URL because "prisma generate" is ran during image
# build and needs a value but doesn't use it
RUN DB_URL=postgresql://placeholder npm run build

CMD ["node", "out/server.js"]
