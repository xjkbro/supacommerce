import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma, plain } from "@/lib/prisma";

const SESSION_COOKIE = "session";
const SESSION_DAYS = 30;

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export const hashPassword = (password) => bcrypt.hash(password, 12);
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash);

// Fields safe to send to the browser.
const PUBLIC_USER_FIELDS = {
    id: true,
    email: true,
    first_name: true,
    last_name: true,
    company: true,
    avatar: true,
    role: true,
    created_at: true,
};

/** Creates a session for userId and sets the session cookie. Server Actions / Route Handlers only. */
export async function createSession(userId) {
    const token = randomBytes(32).toString("base64url");
    const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await prisma.session.create({
        data: { token_hash: hashToken(token), user_id: userId, expires_at: expires },
    });
    cookies().set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires,
    });
}

/** Deletes the current session and clears the cookie. Server Actions / Route Handlers only. */
export async function destroySession() {
    const token = cookies().get(SESSION_COOKIE)?.value;
    if (token) await prisma.session.deleteMany({ where: { token_hash: hashToken(token) } });
    cookies().delete(SESSION_COOKIE);
}

/** The signed-in user (public fields only), or null. Deduplicated per request. */
export const getCurrentUser = cache(async () => {
    const token = cookies().get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const session = await prisma.session.findUnique({
        where: { token_hash: hashToken(token) },
        select: { expires_at: true, user: { select: PUBLIC_USER_FIELDS } },
    });
    if (!session || session.expires_at <= new Date()) return null;
    return plain(session.user);
});

/** For Server Actions: returns the signed-in user or throws. */
export async function requireUser() {
    const user = await getCurrentUser();
    if (!user) throw new Error("You must be signed in.");
    return user;
}

/** For Server Actions: returns the signed-in admin or throws. */
export async function requireAdmin() {
    const user = await getCurrentUser();
    if (user?.role !== "admin") throw new Error("Admin access required.");
    return user;
}

/** For admin pages: renders 404 unless the visitor is an admin (same behaviour as before). */
export async function assertAdminPage() {
    const user = await getCurrentUser();
    if (user?.role !== "admin") notFound();
    return user;
}
