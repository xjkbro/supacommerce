"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { uploadFile } from "@/lib/storage";
import { orNull, toResult } from "./_helpers";

function requireTitleAndSlug(values) {
    if (!String(values.title ?? "").trim() || !String(values.slug ?? "").trim()) {
        throw new Error("Title and slug are required.");
    }
}

/**
 * Creates (id = null) or updates a post. An optional feature image (FormData field "file")
 * is stored as posts/<slug>.png. Returns the post id.
 */
export async function savePost(id, values, formData) {
    return toResult(async () => {
        await requireAdmin();
        requireTitleAndSlug(values);
        const data = {
            title: values.title.trim(),
            slug: values.slug.trim(),
            short_description: orNull(values.short_description),
            content: orNull(values.content),
            category: orNull(values.category),
        };
        const post = id
            ? await prisma.post.update({ where: { id }, data, select: { id: true } })
            : await prisma.post.create({ data, select: { id: true } });

        const file = formData?.get("file");
        if (file && typeof file !== "string" && file.size > 0) {
            await uploadFile("posts", `${data.slug}.png`, file);
        }
        revalidatePath("/posts", "layout");
        revalidatePath("/admin/posts", "layout");
        return post.id;
    });
}

export async function deletePost(id) {
    return toResult(async () => {
        await requireAdmin();
        await prisma.post.delete({ where: { id } });
        revalidatePath("/posts", "layout");
        revalidatePath("/admin/posts", "layout");
        return true;
    });
}

/** Creates (id = null) or updates a post category. Returns its id. */
export async function savePostCategory(id, values) {
    return toResult(async () => {
        await requireAdmin();
        requireTitleAndSlug(values);
        const data = {
            title: values.title.trim(),
            slug: values.slug.trim(),
            description: orNull(values.description),
        };
        const category = id
            ? await prisma.postCategory.update({ where: { id }, data, select: { id: true } })
            : await prisma.postCategory.create({ data, select: { id: true } });
        revalidatePath("/posts", "layout");
        revalidatePath("/admin/post-categories", "layout");
        return category.id;
    });
}
