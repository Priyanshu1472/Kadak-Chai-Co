// Prisma 7 configuration (JavaScript version of the file `prisma init` generates).
// Loads DATABASE_URL from backend/.env so the Prisma CLI can reach PostgreSQL.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
