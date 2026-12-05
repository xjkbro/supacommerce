/**
 * Public URL of a file in storage (MinIO / S3), usable from server and client code.
 * NEXT_PUBLIC_STORAGE_URL is the public base of the bucket, e.g. http://127.0.0.1:9000/supacommerce,
 * and `bucket` is the folder inside it (products, downloads, ...).
 */
export function storageUrl(bucket, key) {
    const base = (process.env.NEXT_PUBLIC_STORAGE_URL ?? "").replace(/\/+$/, "");
    const path = String(key)
        .split("/")
        .map((part) => encodeURIComponent(part))
        .join("/");
    return `${base}/${bucket}/${path}`;
}
