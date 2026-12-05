"use client";
import { createDownload } from "@/app/actions/downloads";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DownloadForm() {
    const router = useRouter();
    const [error, setError] = useState(null);
    // const downloadInput = useRef();
    // const [listDownloads, setListDownloads] = useState(bucket);

    const formik = useFormik({
        initialValues: {
            name: "",
            slug: "",
            description: "",
            // recent: "",
        },
        onSubmit: handleSubmit,
    });
    async function handleSubmit(values) {
        setError(null);
        const { data: id, error } = await createDownload(values);
        if (error) {
            setError(error);
            return;
        }
        router.push(`/admin/downloads/${id}`);
    }

    return (
        <form
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-4 p-2"
        >
            {error && (
                <div role="alert" className="alert alert-error">
                    {error}
                </div>
            )}
            <div className="grid grid-cols-2 gap-4 md:h-[90vh]">
                <div className="w-full p-2 overflow-y-scroll col-span-1 row-span-2">
                    <div className="flex justify-end">
                        <button type="submit" className="btn btn-primary">
                            Save
                        </button>
                    </div>
                    <div className="form-control w-full">
                        <label className="label">
                            <span className="label-text">Download Name</span>
                        </label>
                        <input
                            type="text"
                            placeholder="Type here"
                            className="input input-bordered w-full "
                            {...formik.getFieldProps("name")}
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
                    <div name="image" className="form-control w-full">
                        <label className="label">
                            <span className="label-text">Upload File</span>
                        </label>
                        <div className="flex">
                            <input
                                // ref={productImageInput}
                                type="file"
                                accept="image/png"
                                disabled
                                className="file-input file-input-bordered w-full"
                            />
                            <button
                                disabled
                                className="btn btn-outline"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleUpload();
                                }}
                            >
                                Upload
                            </button>
                        </div>
                        <small>
                            To upload files, the entry must be created first.
                        </small>
                    </div>
                    <div className="flex justify-end">
                        <button type="submit" className="btn btn-primary">
                            Save
                        </button>
                    </div>
                </div>
                <div className="w-full p-2 border-base-200 border col-span-1 row-span-1">
                    {/* asda */}
                </div>
                <div className="w-full p-2 border-base-200 border col-span-1 row-span-1">
                    {/* asda */}
                </div>
            </div>
        </form>
    );
}
