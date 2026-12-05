import React from "react";
import { notFound } from "next/navigation";
import { getDownloadById, listDownloadProducts } from "@/lib/data/downloads";
import { listProductOptions } from "@/lib/data/products";
import { listFiles } from "@/lib/storage";
import DownloadForm from "./DownloadForm";
// import { v4 as uuidv4 } from "uuid";
export const revalidate = 0;

export default async function EditDownload({ params }) {
    const download = await getDownloadById(params.id);
    if (!download) notFound();
    const [products, selected, bucket] = await Promise.all([
        listProductOptions(),
        listDownloadProducts(download.id),
        listFiles("downloads", download.id),
    ]);
    return (
        <div>
            {/* <br /> */}
            {/* <pre>{JSON.stringify(bucket, null, 2)}</pre> */}
            <DownloadForm
                products={products}
                download={download}
                bucket={bucket}
                prodSelected={selected}
            />
        </div>
    );
}
