"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { listFiles, uploadFile } from "@/lib/storage";
import { orNull, requireFile, toResult } from "./_helpers";

/** Creates a download record and returns its id. */
export async function createDownload(values) {
    return toResult(async () => {
        await requireAdmin();
        if (!String(values.name ?? "").trim()) throw new Error("Name is required.");
        const download = await prisma.download.create({
            data: { name: values.name.trim(), slug: orNull(values.slug), description: orNull(values.description) },
            select: { id: true },
        });
        revalidatePath("/admin/downloads");
        return download.id;
    });
}

/** Updates a download and replaces the set of products it is attached to. */
export async function updateDownload(id, values, productIds = []) {
    return toResult(async () => {
        await requireAdmin();
        await prisma.$transaction([
            prisma.download.update({
                where: { id },
                data: {
                    name: values.name,
                    slug: orNull(values.slug),
                    type: orNull(values.type),
                    description: orNull(values.description),
                    file: orNull(values.file),
                },
            }),
            prisma.productDownload.deleteMany({ where: { download_id: id } }),
            prisma.productDownload.createMany({
                data: [...new Set(productIds)].map((productId) => ({ product_id: productId, download_id: id })),
            }),
        ]);
        revalidatePath("/admin/downloads", "layout");
        revalidatePath("/downloads");
        revalidatePath("/products", "layout");
        return true;
    });
}

/** Uploads a file (FormData field "file") into the download's folder; returns its files. */
export async function uploadDownloadFile(id, formData) {
    return toResult(async () => {
        await requireAdmin();
        const file = requireFile(formData);
        // Keep only the base name; strip anything that could act as a path.
        const name = file.name.split(/[\\/]/).pop().replace(/^\.+/, "") || "file";
        await uploadFile("downloads", `${id}/${name}`, file);
        return listFiles("downloads", id);
    });
}
