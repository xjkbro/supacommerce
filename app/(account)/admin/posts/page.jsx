import { listPosts } from "@/lib/data/posts";
import Link from "next/link";
import PostsTable from "./PostsTable";

export const revalidate = 0;

export default async function Categories() {
    const posts = await listPosts();
    return (
        <div>
            <PostsTable posts={posts} />
        </div>
    );
}
