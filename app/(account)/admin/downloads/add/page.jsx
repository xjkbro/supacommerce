import React from "react";
import DownloadForm from "./DownloadForm";
// import { v4 as uuidv4 } from "uuid";
export const revalidate = 0;

export default async function AddDownload() {

    return (
        <div>
            {/* <br /> */}
            {/* <pre>{JSON.stringify(downloads, null, 2)}</pre> */}
            <DownloadForm />
        </div>
    );
}
