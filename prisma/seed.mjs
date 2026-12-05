// Seeds the database (run with `npm run db:seed`, after migrations):
//  - imports src/data/real-data/products.csv (existing product ids are skipped)
//  - creates the admin user from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD if missing
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import bcrypt from "bcryptjs";
import { createPrismaClient } from "../lib/prisma-client.mjs";

const prisma = createPrismaClient();

// The app expects json_specifications as [{ heading, rows: [{ key, value }] }].
// Anything else in the export (old test data) is dropped.
function normalizeSpecs(raw) {
    if (!raw) return undefined;
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : undefined;
    } catch {
        return undefined;
    }
}

try {
    const csvPath = fileURLToPath(new URL("../src/data/real-data/products.csv", import.meta.url));
    const rows = parse(await readFile(csvPath, "utf8"), { columns: true, skip_empty_lines: true });

    const products = rows.map((r) => ({
        id: r.id,
        title: r.title.trim(),
        slug: r.slug,
        image: r.image || null,
        price: Number(r.price) || 0,
        quantity: Number(r.quantity) || 0,
        short_description: r.short_description || null,
        description: r.description || null,
        specifications: r.specifications || null,
        json_specifications: normalizeSpecs(r.json_specifications),
        available: r.available === "true",
        visible: r.visible === "true",
    }));

    let inserted = 0;
    // Batched to stay under max_allowed_packet (descriptions are large).
    for (let i = 0; i < products.length; i += 200) {
        const { count } = await prisma.product.createMany({
            data: products.slice(i, i + 200),
            skipDuplicates: true,
        });
        inserted += count;
    }
    console.log(`Products: ${inserted} inserted, ${products.length - inserted} already present.`);

    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (email && password) {
        const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
        if (existing) {
            console.log(`Admin user already exists: ${email}`);
        } else {
            await prisma.user.create({
                data: { email, password_hash: await bcrypt.hash(password, 12), first_name: "Admin", role: "admin" },
            });
            console.log(`Admin user created: ${email}`);
        }
    } else {
        console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set; skipping admin user.");
    }
} finally {
    await prisma.$disconnect();
}
