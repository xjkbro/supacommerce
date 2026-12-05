import { notFound } from "next/navigation";
import { getPostCategoryById } from "@/lib/data/posts";
import Link from "next/link";
import CategoryForm from "./CategoryForm";
export const revalidate = 0;

export default async function EditPostCategory({ params }) {
    const category = await getPostCategoryById(params.id);
    if (!category) notFound();
    return (
        <div>
            <CategoryForm category={category} />
        </div>
    );
}
