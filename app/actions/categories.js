"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { uploadFile } from "@/lib/storage";
import { orNull, toResult } from "./_helpers";

function revalidateCategories() {
    revalidatePath("/categories", "layout");
    revalidatePath("/admin/categories", "layout");
}

/**
 * Creates (id = null) or updates a product category. An optional image (FormData field
 * "file") is stored as categories/<slug>.png. Returns the category id.
 */
export async function saveCategory(id, values, formData) {
    return toResult(async () => {
        await requireAdmin();
        if (!String(values.title ?? "").trim() || !String(values.slug ?? "").trim()) {
            throw new Error("Title and slug are required.");
        }
        if (id && values.parent === id) throw new Error("A category cannot be its own parent.");
        const data = {
            title: values.title.trim(),
            slug: values.slug.trim(),
            short_description: orNull(values.short_description),
            description: orNull(values.description),
            parent: orNull(values.parent),
        };
        const category = id
            ? await prisma.category.update({ where: { id }, data, select: { id: true } })
            : await prisma.category.create({ data, select: { id: true } });

        const file = formData?.get("file");
        if (file && typeof file !== "string" && file.size > 0) {
            await uploadFile("categories", `${data.slug}.png`, file);
        }
        revalidateCategories();
        return category.id;
    });
}

/** Deletes a category. Its subcategories become top-level; product links are removed. */
export async function deleteCategory(id) {
    return toResult(async () => {
        await requireAdmin();
        await prisma.category.delete({ where: { id } });
        revalidateCategories();
        return true;
    });
}
