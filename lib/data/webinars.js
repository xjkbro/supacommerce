import "server-only";
import { prisma, plain } from "@/lib/prisma";

export async function listWebinars() {
    return plain(await prisma.webinar.findMany({ orderBy: { date: "desc" } }));
}

export async function getWebinarById(id) {
    return plain(await prisma.webinar.findUnique({ where: { id } }));
}
