"use server";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import {
    createSession,
    destroySession,
    hashPassword,
    requireUser,
    verifyPassword,
} from "@/lib/auth";
import { uploadFile } from "@/lib/storage";
import { storageUrl } from "@/lib/storage-url";
import { orNull, requireFile, toResult } from "./_helpers";

export async function login({ email, password }) {
    const user = await prisma.user.findUnique({
        where: { email: String(email ?? "").trim().toLowerCase() },
        select: { id: true, password_hash: true },
    });
    // Same message for unknown email and wrong password.
    if (!user || !(await verifyPassword(String(password ?? ""), user.password_hash))) {
        return { error: "Invalid email or password." };
    }
    await createSession(user.id);
    revalidatePath("/", "layout");
    return { data: true };
}

export async function register({ email, password, first_name, last_name }) {
    return toResult(async () => {
        email = String(email ?? "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
        if (String(password ?? "").length < 8) throw new Error("Password must be at least 8 characters.");
        const user = await prisma.user.create({
            data: {
                email,
                password_hash: await hashPassword(password),
                first_name: orNull(first_name),
                last_name: orNull(last_name),
            },
            select: { id: true },
        });
        await createSession(user.id);
        revalidatePath("/", "layout");
        return true;
    });
}

export async function logout() {
    await destroySession();
    revalidatePath("/", "layout");
}

export async function updateProfile({ first_name, last_name, company, avatar }) {
    return toResult(async () => {
        const user = await requireUser();
        await prisma.user.update({
            where: { id: user.id },
            data: {
                first_name: orNull(first_name),
                last_name: orNull(last_name),
                company: orNull(company),
                avatar: orNull(avatar),
            },
        });
        revalidatePath("/", "layout");
        return true;
    });
}

/** Uploads an avatar image and returns its public URL (saved on the next updateProfile). */
export async function uploadAvatar(formData) {
    return toResult(async () => {
        const user = await requireUser();
        const file = requireFile(formData);
        if (!file.type.startsWith("image/")) throw new Error("Avatar must be an image.");
        const key = `${user.id}/${uuidv4()}.png`;
        await uploadFile("avatars", key, file);
        return storageUrl("avatars", key);
    });
}
