import { listPosts } from "@/lib/data/posts";
import { storageUrl } from "@/lib/storage-url";

import Image from "next/image";
import Link from "next/link";
import React from "react";

export default async function FeaturePosts() {
    const posts = await listPosts();
    return (
        <div className="w-11/12 md:w-3/4 my-12 mx-auto">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black my-4">Articles</h2>
                <Link
                    className="hover:underline uppercase text-sm font-semibold"
                    href="/posts"
                >
                    View All
                </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
                {[...posts].map((item, i) => (
                    <div
                        key={item.title + i}
                        className="card w-full h-full bg-base-100 shadow-xl image-full aspect-square"
                    >
                        <figure>
                            <Image
                                src={storageUrl("posts", `${item.slug}.png`)}
                                alt={item.title}
                                width={300}
                                height={200}
                                className="object-cover w-full h-full"
                            />
                        </figure>
                        <div className="card-body">
                            <h2 className="card-title text-white">
                                {item.title}
                            </h2>
                            <p className="text-white">
                                {item.short_description}
                            </p>
                            <div className="card-actions justify-end">
                                <Link
                                    href={`/posts/${item.slug}`}
                                    className="btn btn-primary"
                                >
                                    Read Now
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
