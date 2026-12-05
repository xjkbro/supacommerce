"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { orNull, toResult } from "./_helpers";

export async function createWebinar(values) {
    return toResult(async () => {
        await requireAdmin();
        if (!String(values.title ?? "").trim()) throw new Error("Title is required.");
        const webinar = await prisma.webinar.create({
            data: {
                title: values.title.trim(),
                description: orNull(values.description),
                date: values.date ? new Date(values.date) : null,
                registration_link: orNull(values.registration_link),
            },
            select: { id: true },
        });
        revalidatePath("/webinars");
        revalidatePath("/admin/webinars", "layout");
        return webinar.id;
    });
}
