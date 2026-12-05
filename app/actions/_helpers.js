import "server-only";

/** Turns empty strings into null (for optional columns / foreign keys). */
export const orNull = (v) => (v === "" || v === undefined ? null : v);

/** Runs an action body and converts errors into { error } results the forms can display. */
export async function toResult(fn) {
    try {
        return { data: await fn() };
    } catch (err) {
        // P2002: unique constraint (slug / email). P2025: record to update/delete not found.
        if (err?.code === "P2002") return { error: "That slug (or email) is already in use." };
        if (err?.code === "P2025") return { error: "That record no longer exists." };
        if (err?.code === "NEXT_REDIRECT" || err?.digest?.startsWith?.("NEXT_REDIRECT")) throw err;
        console.error(err);
        return { error: err?.message ?? "Something went wrong." };
    }
}

export function requireFile(formData, field = "file") {
    const file = formData.get(field);
    if (!file || typeof file === "string" || file.size === 0) throw new Error("No file selected.");
    return file;
}
