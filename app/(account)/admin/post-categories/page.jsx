import { listPostCategories } from "@/lib/data/posts";
import Link from "next/link";
export const revalidate = 0;

export default async function PostCategories() {
    const postCategory = await listPostCategories();
    return (
        <div className="prose w-full">
            {postCategory.map((item) => (
                <ul key={item.slug}>
                    <li>
                        <Link href={`/admin/post-categories/${item.id}`}>
                            {item.title}
                        </Link>
                    </li>
                </ul>
            ))}
        </div>
    );
}
