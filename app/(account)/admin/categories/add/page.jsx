import { listCategories } from "@/lib/data/categories";
import CategoryForm from "../CategoryForm";

// do not cache this page
export const revalidate = 0;

export default async function Category() {
    // const page = searchParams.page ? searchParams.page : 0;
    const categories = await listCategories();
    return (
        <div>
            <CategoryForm categories={categories} />
        </div>
    );
}
