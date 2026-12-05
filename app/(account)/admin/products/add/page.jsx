import { listCategories } from "@/lib/data/categories";
import ProductForm from "../ProductForm";

export const revalidate = 0;

export default async function Product() {
    const categories = await listCategories();

    return (
        <>
            {/* <pre>{JSON.stringify(data, null, 2)}</pre> */}
            <ProductForm categories={categories} />
        </>
    );
}
