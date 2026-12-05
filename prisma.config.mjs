// Prisma CLI configuration (migrate, generate, seed, studio).
// Prisma 7 doesn't read .env files itself: load them the same way Next.js does
// (.env.local first, then .env).
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
        seed: "tsx prisma/seed.mjs",
    },
    datasource: {
        // process.env rather than env(): `prisma generate` must work without a database.
        url: process.env.DATABASE_URL,
    },
});
