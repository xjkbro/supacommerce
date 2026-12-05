import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./generated/prisma/client.ts";

/**
 * Builds the MariaDB-driver config (used for MySQL) from DATABASE_URL. The same URL is used by
 * the Prisma CLI for migrations, so TLS uses Prisma's own parameter:
 *   mysql://user:pass@host:3306/db?sslaccept=strict                 TLS, verify the certificate
 *   mysql://user:pass@host:3306/db?sslaccept=accept_invalid_certs   TLS, self-signed cert
 *   mysql://user:pass@127.0.0.1:3306/db?allowPublicKeyRetrieval=true   local, no TLS
 */
export function adapterConfigFromUrl(url) {
    if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
    const u = new URL(url);
    const config = {
        host: u.hostname,
        port: Number(u.port || 3306),
        user: decodeURIComponent(u.username),
        password: decodeURIComponent(u.password),
        database: decodeURIComponent(u.pathname.replace(/^\//, "")),
        connectionLimit: Number(u.searchParams.get("connectionLimit") ?? 10),
        // Prisma 7's default is 1s, too short for a database on another host/network.
        connectTimeout: Number(u.searchParams.get("connectTimeout") ?? 10_000),
    };
    if (u.searchParams.get("allowPublicKeyRetrieval") === "true") config.allowPublicKeyRetrieval = true;
    const sslaccept = u.searchParams.get("sslaccept");
    if (sslaccept === "strict") config.ssl = { rejectUnauthorized: true };
    else if (sslaccept === "accept_invalid_certs") config.ssl = { rejectUnauthorized: false };
    return config;
}

export function createPrismaClient(url = process.env.DATABASE_URL) {
    return new PrismaClient({ adapter: new PrismaMariaDb(adapterConfigFromUrl(url)) });
}
