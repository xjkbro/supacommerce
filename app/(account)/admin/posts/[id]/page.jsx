import { notFound } from "next/navigation";
import { getPostById, listPostCategories } from "@/lib/data/posts";
import PostForm from "../PostForm";

export const revalidate = 0;

export default async function EditPost({ params }) {
    const [post, categories] = await Promise.all([getPostById(params.id), listPostCategories()]);
    if (!post) notFound();

    return (
        <div>
            <PostForm post={post} categories={categories} />
        </div>
    );
}
