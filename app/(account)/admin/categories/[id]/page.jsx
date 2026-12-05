import { notFound } from "next/navigation";
import { getCategoryById, listCategories } from "@/lib/data/categories";
import Link from "next/link";
import CategoryForm from "../CategoryForm";
export const revalidate = 0;

export default async function Category({ params }) {
    const [categories, category] = await Promise.all([listCategories(), getCategoryById(params.id)]);
    if (!category) notFound();

    return (
        <div>
            <CategoryForm categories={categories} category={category} />
        </div>
    );
}
