# Installation

1. Run `docker run -u 1000:1000 --rm -w /app -v $(pwd):/app -it -p 3000:3000 node:slim bash` pour executer des commandes dans le container.
2. Run `npm init -y` pour initialiser votre projet.
3. Run `npm i express` pour installer les dependances.
4. Run `npm i -D typescript tsx prisma @types/node @types/express` pour installer les dependances requise en developpement.
5. Run `npx prisma orm init --yes --target postgres --authoring psl` pour installer prisma8.
6. Edit [`package.json`](package.json)
```json
"scripts": {
    "dev": "tsx watch src/index.ts",
    "contract:emit": "prisma contract emit",
    "migration:plan": "prisma migration plan",
    "migrate": "prisma db migrate",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
```
7. Creer un [`compose.yml`](compose.yml)
```yaml
services:
  app:
    image: node:slim
    working_dir: /app
    user: 1000:1000
    ports:
      - 3000:3000
    volumes:
      - .:/app
    command: "npm run dev"
    depends_on:
      bdd:
        condition: service_healthy

  bdd:
    image: postgres:alpine
    environment:
      POSTGRES_PASSWORD: password
      POSTGRES_DB: prisma
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d prisma"]
      interval: 3s
      timeout: 5s
      retries: 5
```
8. Creer le fichier ['.env'](.env)
```bash
DATABASE_URL="postgresql://<user>:<password>@<service>:5432/<database_name>"
```
9. Edit [`contract.prisma`](src/prisma/contract.prisma)
```bash
// use prisma-8

model User {
  id        Int                @id @default(autoincrement())
  email     String             @unique
  username  String?
  createdAt DateTime           @default(now()) @onCreate(now())
  updatedAt temporal.UpdatedAt
}
```
10. Creer [`index.ts`](src/index.ts)
```ts
import express from 'express'
import { db } from './prisma/db'

const app = express()
app.use(express.json())

app.get('/users', async (req, res) => {
    const users = await db.orm.public.User.all()
    res.json(users)
})
app.listen(3000)
```
11. Sortir du container.
12. Run `docker compose up -d`
13. Run `docker compose exec app bash` pour executer des commandes.
14. Run `npm run contract:emit` pour emettre le contract.
15. Run `npm run migration:plan` pour preparer la migration.
16. Run `npm run migrate` pour appliquer la migration.