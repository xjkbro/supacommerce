import "server-only";
import { prisma, plain } from "@/lib/prisma";

const LIST_FIELDS = { id: true, title: true, slug: true, image: true, short_description: true, price: true };

/** Visible products for the storefront, search bar and quotation tool. */
export async function listVisibleProducts() {
    return plain(
        await prisma.product.findMany({ where: { visible: true }, select: LIST_FIELDS, orderBy: { title: "asc" } })
    );
}

export async function listProductsForAdmin() {
    return plain(
        await prisma.product.findMany({
            select: { ...LIST_FIELDS, visible: true, available: true },
            orderBy: { title: "asc" },
        })
    );
}

/** Minimal id/title list for pickers. */
export function listProductOptions() {
    return prisma.product.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } });
}

export async function getProductBySlug(slug) {
    return plain(await prisma.product.findUnique({ where: { slug } }));
}

export async function getProductById(id) {
    return plain(await prisma.product.findUnique({ where: { id } }));
}

/**
 * Title search over visible products. Each word is prefix-matched ("tgw" finds "tGW-715")
 * using the FULLTEXT index, with a LIKE fallback for words shorter than the index's minimum.
 * Raw SQL: Prisma's MySQL full-text *search* API is still a preview feature.
 */
export async function searchProducts(term, { limit = 100 } = {}) {
    const words = String(term ?? "")
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean)
        .slice(0, 10);
    if (words.length === 0) return [];
    if (words.every((w) => w.length >= 3)) {
        const booleanQuery = words.map((w) => `+${w}*`).join(" ");
        return plain(
            await prisma.$queryRaw`
                SELECT id, title, slug, image, short_description, price FROM products
                WHERE visible = TRUE AND MATCH(title) AGAINST (${booleanQuery} IN BOOLEAN MODE)
                ORDER BY title LIMIT ${limit}`
        );
    }
    return plain(
        await prisma.product.findMany({
            where: { visible: true, AND: words.map((w) => ({ title: { contains: w } })) },
            select: LIST_FIELDS,
            orderBy: { title: "asc" },
            take: limit,
        })
    );
}

/** Categories a product belongs to: [{ id, title, slug }]. */
export async function getProductCategories(productId) {
    const links = await prisma.productToCategory.findMany({
        where: { product_id: productId },
        select: { category: { select: { id: true, title: true, slug: true } } },
        orderBy: { category: { title: "asc" } },
    });
    return links.map((l) => l.category);
}

/** The product's (single, admin-editable) category id, or "". */
export async function getProductCategoryId(productId) {
    const link = await prisma.productToCategory.findFirst({
        where: { product_id: productId },
        select: { category_id: true },
    });
    return link?.category_id ?? "";
}

/** Downloads attached to a product: [{ id, name, slug, file, type }]. */
export async function getProductDownloads(productId) {
    const links = await prisma.productDownload.findMany({
        where: { product_id: productId },
        select: { download: { select: { id: true, name: true, slug: true, file: true, type: true } } },
        orderBy: { download: { name: "asc" } },
    });
    return links.map((l) => l.download);
}

/** Visible products in a category: [{ id, title, slug, short_description, price }]. */
export async function listProductsInCategory(categoryId) {
    return plain(
        await prisma.product.findMany({
            where: { visible: true, categories: { some: { category_id: categoryId } } },
            select: { id: true, title: true, slug: true, short_description: true, price: true },
            orderBy: { title: "asc" },
        })
    );
}
