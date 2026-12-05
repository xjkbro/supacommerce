import { NextResponse } from "next/server";
import { listPosts } from "@/lib/data/posts";

// do not cache this page
export const revalidate = 0;

export async function GET() {
    return NextResponse.json(await listPosts());
}
