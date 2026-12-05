import { listWebinars } from "@/lib/data/webinars";
import Link from "next/link";
export const revalidate = 0;

export default async function Webinars() {
    const webinars = await listWebinars();
    return (
        <div>
            {webinars.map((item) => (
                <div key={item.id}>
                    <Link href={"/admin/webinars/" + item.id}>
                        {item.title}
                    </Link>
                </div>
            ))}
        </div>
    );
}
