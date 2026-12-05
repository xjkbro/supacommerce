"use client";
import { savePostCategory } from "@/app/actions/posts";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CategoryForm({ categories }) {
    const router = useRouter();
    const [error, setError] = useState(null);

    const formik = useFormik({
        initialValues: {
            title: "",
            slug: "",
            description: "",
        },
        onSubmit: handleSubmit,
    });
    async function handleSubmit(values) {
        setError(null);
        const { data: id, error } = await savePostCategory(null, values);
        if (error) {
            setError(error);
            return;
        }
        router.push("/admin/post-categories/" + id);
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
                    <div className="flex justify-end">
                        <button type="submit" className="btn btn-primary">
                            Save
                        </button>
                    </div>
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text">Category Name</span>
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
                        <input
                            type="text"
                            placeholder="Type here"
                            className="input input-bordered w-full "
                            {...formik.getFieldProps("slug")}
                        />
                    </div>
                    <div className="form-control w-full">
                        <label className="label" htmlFor="description">
                            <span className="label-text">Description</span>
                        </label>
                        <textarea
                            className="textarea textarea-bordered h-56"
                            name="description"
                            placeholder="Description"
                            {...formik.getFieldProps("description")}
                        ></textarea>
                    </div>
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
