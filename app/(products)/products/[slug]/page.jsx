import { getProductBySlug, getProductCategories, getProductDownloads } from "@/lib/data/products";
import { listFiles } from "@/lib/storage";
import { storageUrl } from "@/lib/storage-url";
import Link from "next/link";
import ImageLayout from "./ImageLayout";
import CartHandler from "./CartHandler";
import JSONSpecificationTable from "@/components/ui/products/JSONSpecificationTable";
import { notFound } from "next/navigation";
import { fileTypeOptions } from "@/lib/admin-constants";

export const revalidate = 0;

export default async function SingleProduct({ params }) {
    const product = await getProductBySlug(params.slug);

    if (!product) {
        notFound();
    }

    const [images, productDownloads, belongsTo] = await Promise.all([
        listFiles("products", product.id),
        getProductDownloads(product.id),
        getProductCategories(product.id),
    ]);
    const prodImages = images.map((item) => storageUrl("products", `${product.id}/${item.name}`));
    return (
        <main className="bg-base-100 shadow-lg md:border border-base-200 w-11/12 md:w-3/4 my-12 rounded-xl mx-auto md:y-12">
            <div className="max-h-1/2 h-1/2 w-11/12 mx-auto mb-12">
                {/* Breadcrumb */}
                <div className="m-2">
                    <div className="text-sm breadcrumbs p-2">
                        {belongsTo.map((c) => (
                            <ul key={c.id}>
                                <li>
                                    <Link href="/">Home</Link>
                                </li>
                                <li>
                                    <Link href="/products/">Products</Link>
                                </li>
                                <li>
                                    <Link href={"/categories/" + c.slug}>
                                        {c.title}
                                    </Link>
                                </li>
                            </ul>
                        ))}
                    </div>
                </div>
                <div className="flex  flex-col lg:flex-row md:items-center justify-between gap-4">
                    <ImageLayout product={product} images={prodImages} />

                    <div className="w-full md:w-1/2">
                        <div className="mb-2">
                            <div>
                                {belongsTo.map((c) => (
                                    <Link
                                        key={c.id}
                                        className="badge"
                                        href={"/categories/" + c.slug}
                                    >
                                        New Product
                                    </Link>
                                ))}
                            </div>
                            <h1 className="text-5xl font-bold">
                                {product.title}
                            </h1>
                            <span className="text-4xl font-bold">
                                ${product.price}
                            </span>
                            <p className="py-6">{product.short_description}</p>
                            <CartHandler product={product} />
                        </div>

                        {productDownloads.length > 0 ? (
                            <div className="my-2">
                                <h3 className="text-xl font-bold my-4">
                                    Product Documentation & References
                                </h3>
                                {/* <DownloadsReferences
                                    productDownloads={productDownloads}
                                /> */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    {productDownloads.map((item) => (
                                        <Link
                                            href={storageUrl("downloads", `${item.id}/${item.file}`)}
                                            key={item.id}
                                            target="__blank"
                                            className="flex gap-2 items-center bg-[#f4f4f4] p-2 rounded-md"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-8 h-8"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                                                />
                                            </svg>
                                            <div className="flex flex-col gap-1">
                                                <span className="font-bold text-sm ">
                                                    {fileTypeOptions.map(
                                                        (type) =>
                                                            type.value == item.type
                                                                ? type.name
                                                                : ""
                                                    )}
                                                    {/* {item.name ? item.name : "User Manual"} */}
                                                </span>
                                                <span className="font- text-sm text-neutral">
                                                    4 downloads
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <></>
                        )}
                    </div>
                </div>
            </div>

            {product.description == "" ? (
                <></>
            ) : (
                <>
                    <hr />
                    <h2 className="text-2xl font-bold m-4 ml-8 ">
                        Product Description
                    </h2>
                    <div className="prose max-w-full m-8 ">
                        <div
                            dangerouslySetInnerHTML={{
                                __html: product.description,
                            }}
                        />
                    </div>
                </>
            )}

            {product?.json_specifications == "" ||
            product?.json_specifications == null ||
            JSON.stringify(product?.json_specifications) ==
                JSON.stringify([
                    { rows: [{ key: "", value: "" }], heading: "" },
                ]) ? (
                <></>
            ) : (
                <>
                    <hr />
                    <h2 className="text-2xl font-bold m-4 ml-8">
                        Specifications
                    </h2>
                    <div className="max-w-full md:m-8">
                        <JSONSpecificationTable
                            data={product.json_specifications}
                        />
                    </div>
                </>
            )}
        </main>
    );
}
