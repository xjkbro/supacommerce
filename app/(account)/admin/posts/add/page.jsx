import { listPostCategories } from "@/lib/data/posts";
import PostForm from "../PostForm";

export const revalidate = 0;

export default async function AddPost() {
    const categories = await listPostCategories();

    return (
        <div>
            <PostForm categories={categories} />
        </div>
    );
}
