import { getCategoryById, getCategoryBySlug, listChildCategories } from "@/lib/data/categories";
import { listProductsInCategory } from "@/lib/data/products";
import { notFound } from "next/navigation";
import CategoryHeader from "../CategoryHeader";
import CategoryTabs from "../CategoryTabs";

export const revalidate = 0;
export default async function SingleCategory({ params }) {
    const category = await getCategoryBySlug(params.slug);
    if (!category) notFound();

    const [children, products, parent] = await Promise.all([
        listChildCategories(category.id),
        listProductsInCategory(category.id),
        category.parent ? getCategoryById(category.parent) : null,
    ]);

    return (
        <main>
            <CategoryHeader category={category} parentSlug={parent?.slug ?? null} />
            <div className="w-11/12 md:w-3/4 my-12 mx-auto min-h-[36rem]">
                <CategoryTabs
                    category={category}
                    subcategories={children}
                    products={products}
                />
            </div>
        </main>
    );
}
