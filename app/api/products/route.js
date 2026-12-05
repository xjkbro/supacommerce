import { NextResponse, NextRequest } from "next/server";
import { listVisibleProducts, searchProducts } from "@/lib/data/products";

// import { Redis } from "@upstash/redis";

// do not cache this page
// export const revalidate = 3600;

// const redis = new Redis({
//     url: process.env.UPSTASH_REDIS_REST_URL,
//     token: process.env.UPSTASH_REDIS_REST_TOKEN,
// });

export const dynamic = "force-dynamic";

/** GET /api/products[?search=term]: visible products (all, or matching the search term). */
export async function GET(request) {
    const search = request.nextUrl.searchParams.get("search");
    const products = search ? await searchProducts(search) : await listVisibleProducts();
    return NextResponse.json(products);
}
