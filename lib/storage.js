import "server-only";
import {
    S3Client,
    ListObjectsV2Command,
    PutObjectCommand,
    CopyObjectCommand,
    DeleteObjectCommand,
} from "@aws-sdk/client-s3";

/**
 * All files live in one bucket (S3_BUCKET), in a folder per kind of file. The functions below
 * take that folder name as `bucket`, as the app used separate Supabase buckets before.
 */
export const BUCKETS = ["products", "downloads", "posts", "categories", "avatars"];
const S3_BUCKET = process.env.S3_BUCKET;

const globalForS3 = globalThis;
const s3 =
    globalForS3.__supacommerceS3 ??
    new S3Client({
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION ?? "us-east-1",
        forcePathStyle: true, // required for MinIO
        credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY ?? "",
            secretAccessKey: process.env.S3_SECRET_KEY ?? "",
        },
    });
if (process.env.NODE_ENV !== "production") globalForS3.__supacommerceS3 = s3;

/** Full object key inside S3_BUCKET for a file `key` in the folder `bucket`. */
function objectKey(bucket, key = "") {
    if (!BUCKETS.includes(bucket)) throw new Error(`Unknown storage folder: ${bucket}`);
    if (!S3_BUCKET) throw new Error("S3_BUCKET is not set (see .env.example).");
    return `${bucket}/${key}`;
}

/**
 * Lists the files directly inside `folder`, sorted by name.
 * Returns [{ name }] with names relative to the folder (like Supabase storage `list`).
 */
export async function listFiles(bucket, folder = "") {
    const prefix = objectKey(bucket, folder ? `${String(folder).replace(/\/+$/, "")}/` : "");
    const files = [];
    let ContinuationToken;
    do {
        let res;
        try {
            res = await s3.send(
                new ListObjectsV2Command({ Bucket: S3_BUCKET, Prefix: prefix, Delimiter: "/", ContinuationToken })
            );
        } catch (err) {
            // A missing bucket shouldn't take pages down: render without the files and say why.
            if (err?.name === "NoSuchBucket") {
                console.warn(`[storage] Bucket "${S3_BUCKET}" does not exist; create it in MinIO (see README).`);
                return [];
            }
            throw err;
        }
        for (const obj of res.Contents ?? []) {
            files.push({ name: obj.Key.slice(prefix.length), size: obj.Size });
        }
        ContinuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (ContinuationToken);
    return files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

/** Uploads a File (from FormData) or Buffer, overwriting any existing object at `key`. */
export async function uploadFile(bucket, key, file, contentType) {
    const body = Buffer.isBuffer(file) ? file : Buffer.from(await file.arrayBuffer());
    await s3.send(
        new PutObjectCommand({
            Bucket: S3_BUCKET,
            Key: objectKey(bucket, key),
            Body: body,
            ContentType: contentType ?? file.type ?? "application/octet-stream",
        })
    );
    return { path: key };
}

export async function moveFile(bucket, fromKey, toKey) {
    if (fromKey === toKey) return;
    const from = objectKey(bucket, fromKey);
    const source = `${S3_BUCKET}/${from.split("/").map(encodeURIComponent).join("/")}`;
    await s3.send(new CopyObjectCommand({ Bucket: S3_BUCKET, CopySource: source, Key: objectKey(bucket, toKey) }));
    await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: from }));
}

export async function deleteFile(bucket, key) {
    await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: objectKey(bucket, key) }));
}
