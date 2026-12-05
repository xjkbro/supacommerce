import { notFound } from "next/navigation";
import { listCategories } from "@/lib/data/categories";
import { getProductById, getProductCategoryId } from "@/lib/data/products";
import { listFiles } from "@/lib/storage";
import ProductForm from "../ProductForm";

export const revalidate = 0;

export default async function Product({ params }) {
    const product = await getProductById(params.id);
    if (!product) notFound();
    const [categories, categoryId, bucket] = await Promise.all([
        listCategories(),
        getProductCategoryId(product.id),
        listFiles("products", product.id),
    ]);

    return (
        <>
            {/* <pre>{JSON.stringify(data, null, 2)}</pre> */}
            <ProductForm
                product={product}
                bucket={bucket}
                categories={categories}
                categoryId={categoryId}
            />
        </>
    );
}
