import "server-only";
import { prisma, plain } from "@/lib/prisma";

// Posts are returned with their category embedded as `category: { id, title, slug } | null`.
const POST_SELECT = {
    id: true,
    title: true,
    slug: true,
    short_description: true,
    content: true,
    created_at: true,
    post_category: { select: { id: true, title: true, slug: true } },
};

function shape({ post_category, ...post }) {
    return plain({ ...post, category: post_category ?? null });
}

export async function listPosts() {
    return (await prisma.post.findMany({ select: POST_SELECT, orderBy: { created_at: "desc" } })).map(shape);
}

export async function listPostsInCategory(categoryId) {
    const posts = await prisma.post.findMany({
        where: { category: categoryId },
        select: POST_SELECT,
        orderBy: { created_at: "desc" },
    });
    return posts.map(shape);
}

export async function getPostBySlug(slug) {
    const post = await prisma.post.findUnique({ where: { slug }, select: POST_SELECT });
    return post && shape(post);
}

export async function getPostById(id) {
    const post = await prisma.post.findUnique({ where: { id }, select: POST_SELECT });
    return post && shape(post);
}

const CATEGORY_SELECT = { id: true, title: true, slug: true, description: true };

export function listPostCategories() {
    return prisma.postCategory.findMany({ select: CATEGORY_SELECT, orderBy: { title: "asc" } });
}

export function getPostCategoryBySlug(slug) {
    return prisma.postCategory.findUnique({ where: { slug }, select: CATEGORY_SELECT });
}

export function getPostCategoryById(id) {
    return prisma.postCategory.findUnique({ where: { id }, select: CATEGORY_SELECT });
}
