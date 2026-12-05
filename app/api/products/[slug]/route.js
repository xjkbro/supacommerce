import { NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/data/products";

export const dynamic = "force-dynamic";

/** GET /api/products/:slug: a single visible product. */
export async function GET(_request, { params }) {
    const product = await getProductBySlug(params.slug);
    if (!product || !product.visible) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(product);
}
