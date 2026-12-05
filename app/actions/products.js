"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { listFiles, moveFile, uploadFile } from "@/lib/storage";
import { orNull, requireFile, toResult } from "./_helpers";

function productData(values, jsonSpecifications) {
    if (!String(values.title ?? "").trim()) throw new Error("Title is required.");
    if (!String(values.slug ?? "").trim()) throw new Error("Slug is required.");
    return {
        title: values.title.trim(),
        slug: values.slug.trim(),
        price: parseFloat(values.price) || 0,
        short_description: orNull(values.short_description),
        description: orNull(values.description),
        json_specifications: jsonSpecifications ?? undefined,
        available: Boolean(values.available),
        visible: Boolean(values.visible),
    };
}

/**
 * Creates (id = null) or updates a product, its category link, and the display order of
 * its images. `imageOrder` is the list of current image file names in the desired order.
 * Returns { id, images } where images is the product's image list after reordering.
 */
export async function saveProduct(id, values, jsonSpecifications, imageOrder = []) {
    return toResult(async () => {
        await requireAdmin();
        const data = productData(values, jsonSpecifications);

        const product = await prisma.$transaction(async (tx) => {
            const saved = id
                ? await tx.product.update({ where: { id }, data, select: { id: true } })
                : await tx.product.create({ data, select: { id: true } });
            // The admin UI edits a single category per product.
            await tx.productToCategory.deleteMany({ where: { product_id: saved.id } });
            if (values.category) {
                await tx.productToCategory.create({
                    data: { product_id: saved.id, category_id: values.category },
                });
            }
            return saved;
        });

        // Persist drag-and-drop order: images are listed by name, so rename them in order.
        if (id && imageOrder.length > 0) {
            const stamp = Date.now();
            for (const [i, name] of imageOrder.entries()) {
                await moveFile("products", `${id}/${name}`, `${id}/${stamp}-${String(i).padStart(3, "0")}.png`);
            }
        }

        revalidatePath("/products");
        revalidatePath("/admin/products");
        return { id: product.id, images: id ? await listFiles("products", id) : [] };
    });
}

export async function deleteProduct(id) {
    return toResult(async () => {
        await requireAdmin();
        await prisma.product.delete({ where: { id } });
        revalidatePath("/products");
        revalidatePath("/admin/products");
        return true;
    });
}

/** Uploads an image (FormData field "file") to the product and returns the product's images. */
export async function uploadProductImage(productId, formData) {
    return toResult(async () => {
        await requireAdmin();
        const file = requireFile(formData);
        if (!file.type.startsWith("image/")) throw new Error("Product images must be images.");
        // Sorts after existing images, so new uploads appear last.
        await uploadFile("products", `${productId}/${Date.now()}-999.png`, file);
        return listFiles("products", productId);
    });
}
