import { listWebinars } from "@/lib/data/webinars";
import WebinarForm from "./WebinarForms";

// do not cache this page
export const revalidate = 0;

export default async function Category() {
    // const page = searchParams.page ? searchParams.page : 0;
    const webinars = await listWebinars();
    return (
        <div>
            <WebinarForm webinars={webinars} />
        </div>
    );
}
