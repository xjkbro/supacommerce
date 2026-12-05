"use client";
import { deletePost, savePost } from "@/app/actions/posts";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Editor from "@/components/Editor";
import Link from "next/link";
import { storageUrl } from "@/lib/storage-url";
import Image from "next/image";
import { slugify } from "@/lib/utils";

export default function PostForm({ post, categories }) {
    const router = useRouter();
    const featureImage = useRef();
    const [error, setError] = useState(null);
    const formik = useFormik({
        initialValues: {
            title: post?.title ? post.title : "",
            slug: post?.slug ? post.slug : "",
            short_description: post?.short_description
                ? post.short_description
                : "",
            content: post?.content ? post.content : "",
            category: post?.category?.id ?? "",
        },
        onSubmit: handleSubmit,
    });
    async function handleSubmit(values) {
        setError(null);
        const formData = new FormData();
        if (featureImage.current.files.length > 0) {
            formData.append("file", featureImage.current.files[0]);
        }
        const { data: id, error } = await savePost(post?.id ?? null, values, formData);
        if (error) {
            setError(error);
            return;
        }
        featureImage.current.value = null;
        if (post) router.refresh();
        else router.push("/admin/posts/" + id);
    }
    return (
        <div className="grid grid-cols-1 gap-4 md:h-[90vh]">
            {/* Product Form */}
            <div className="w-full p-2 overflow-y-scroll ">
                <form
                    onSubmit={formik.handleSubmit}
                    className="flex flex-col gap-4 p-2"
                >
                    {error && (
                        <div role="alert" className="alert alert-error">
                            {error}
                        </div>
                    )}
                    <div className="flex justify-end gap-4">
                        <button type="submit" className="btn btn-primary">
                            Save
                        </button>
                        {post && (
                            <>
                                <Link
                                    className="btn btn-outline"
                                    href={"/posts/" + formik.values.slug}
                                >
                                    View
                                </Link>
                                <button
                                    className="btn btn-error cursor-pointer"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        if (!window.confirm("Delete this post?")) return;
                                        const { error } = await deletePost(post.id);
                                        if (error) setError(error);
                                        else router.push("/admin/posts");
                                    }}
                                >
                                    Delete
                                </button>
                            </>
                        )}
                    </div>
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text">Post Title</span>
                        </label>
                        <input
                            type="text"
                            placeholder="Type here"
                            className="input input-bordered w-full "
                            {...formik.getFieldProps("title")}
                        />
                    </div>
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text">Slug</span>
                        </label>
                        <div className="flex flex-wrap items-center w-full">
                            <input
                                type="text"
                                placeholder="Type here"
                                className="input input-bordered flex-grow "
                                {...formik.getFieldProps("slug")}
                            />
                            <span
                                className="tooltip w-12 before:-translate-x-48"
                                data-tip="Must have title filled out to work"
                            >
                                <button
                                    disabled={formik.values.title.length == 0}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        console.log(
                                            slugify(formik.values.title)
                                        );
                                        formik.setFieldValue(
                                            "slug",
                                            slugify(formik.values.title)
                                        );
                                    }}
                                    className="btn btn-square btn-outline"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-6 h-6"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                                        />
                                    </svg>
                                </button>
                            </span>
                        </div>
                    </div>
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text">
                                Short Description
                            </span>
                        </label>
                        <input
                            type="text"
                            placeholder="Type here"
                            className="input input-bordered w-full "
                            {...formik.getFieldProps("short_description")}
                        />
                    </div>
                    <div className="form-control w-full">
                        <label className="label">Post Category</label>
                        <select
                            defaultValue={""}
                            className="select select-bordered w-full"
                            {...formik.getFieldProps("category")}
                        >
                            <option disabled value="">
                                None
                            </option>
                            {categories.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div name="image" className="form-control w-full">
                        {post ? (
                            <div className="mx-auto">
                                <Image
                                    src={storageUrl(
                                        "posts",
                                        formik.values.slug + ".png"
                                    )}
                                    alt={formik.values.title}
                                    width={200}
                                    height={200}
                                />
                            </div>
                        ) : (
                            <></>
                        )}
                        <label className="label">
                            <span className="label-text">Feature Image</span>
                        </label>
                        <div className="flex">
                            <input
                                ref={featureImage}
                                type="file"
                                className="file-input file-input-bordered w-full"
                            />
                        </div>
                    </div>
                    <Editor
                        value={formik.values.content}
                        onChange={(content) => {
                            formik.setFieldValue("content", content);
                        }}
                    />
                    <div className="flex justify-end">
                        <button type="submit" className="btn btn-primary">
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
