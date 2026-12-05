import { listPostCategories } from "@/lib/data/posts";
import CategoryForm from "./CategoryForm";

// do not cache this page
export const revalidate = 0;

export default async function AddPostCategory() {
    const categories = await listPostCategories();
    return (
        <div>
            <CategoryForm categories={categories} />
        </div>
    );
}
