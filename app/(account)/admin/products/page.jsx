import ProductTable from "./ProductTable";

import { listProductsForAdmin } from "@/lib/data/products";

// do not cache this page
export const revalidate = 0;

export default async function Products() {
    const products = await listProductsForAdmin();

    return (
        <div>
            <ProductTable products={products} />
        </div>
    );
}
