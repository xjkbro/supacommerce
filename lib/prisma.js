import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import { createPrismaClient } from "@/lib/prisma-client.mjs";

/**
 * Shared Prisma client (one per server process; reused across hot reloads in dev).
 * Created on first use, so importing this module needs no DATABASE_URL (e.g. during `next build`).
 */
const globalForPrisma = globalThis;

function getClient() {
    globalForPrisma.__supacommercePrisma ??= createPrismaClient();
    return globalForPrisma.__supacommercePrisma;
}

export const prisma = new Proxy(
    {},
    {
        get(_target, prop) {
            const client = getClient();
            const value = client[prop];
            return typeof value === "function" ? value.bind(client) : value;
        },
    }
);

/**
 * Makes Prisma results safe to pass from Server Components to Client Components and keeps the
 * shapes the UI expects: Decimal -> number, Date -> ISO string (recursively).
 */
export function plain(value) {
    if (value === null || value === undefined) return value;
    if (Array.isArray(value)) return value.map(plain);
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "object") {
        if (Prisma.Decimal.isDecimal(value)) return value.toNumber();
        // Leave JSON column values (plain objects/arrays) intact but still walk them.
        const out = {};
        for (const [k, v] of Object.entries(value)) out[k] = plain(v);
        return out;
    }
    return value;
}
