import "server-only";
import { prisma, plain } from "@/lib/prisma";

export async function listDownloads() {
    return plain(await prisma.download.findMany({ orderBy: { name: "asc" } }));
}

export async function getDownloadById(id) {
    return plain(await prisma.download.findUnique({ where: { id } }));
}

/** Products a download is attached to: [{ id, title }]. */
export async function listDownloadProducts(downloadId) {
    const links = await prisma.productDownload.findMany({
        where: { download_id: downloadId },
        select: { product: { select: { id: true, title: true } } },
        orderBy: { product: { title: "asc" } },
    });
    return links.map((l) => l.product);
}
