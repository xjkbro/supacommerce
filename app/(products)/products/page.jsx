import ProductGrid from "./ProductGrid";

import { listVisibleProducts } from "@/lib/data/products";


export const revalidate = 0;

export default async function Products() {
    // const page = searchParams.page ? searchParams.page : 0;
    const products = await listVisibleProducts();
    return (
        <div>
            <ProductGrid products={products} />
        </div>
    );
}
