import "server-only";
import { prisma, plain } from "@/lib/prisma";

const LIST_FIELDS = { id: true, title: true, slug: true, short_description: true, parent: true };

/** All categories, for building menus and trees. */
export function listCategories() {
    return prisma.category.findMany({ select: LIST_FIELDS, orderBy: { title: "asc" } });
}

export function listTopLevelCategories() {
    return prisma.category.findMany({ where: { parent: null }, select: LIST_FIELDS, orderBy: { title: "asc" } });
}

export function listChildCategories(parentId) {
    return prisma.category.findMany({ where: { parent: parentId }, select: LIST_FIELDS, orderBy: { title: "asc" } });
}

export async function getCategoryBySlug(slug) {
    return plain(await prisma.category.findUnique({ where: { slug } }));
}

export async function getCategoryById(id) {
    return plain(await prisma.category.findUnique({ where: { id } }));
}
