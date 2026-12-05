import { notFound } from "next/navigation";
import { getWebinarById } from "@/lib/data/webinars";
import Link from "next/link";
export const revalidate = 0;

export default async function Webinar({ params }) {
    const webinar = await getWebinarById(params.id);
    if (!webinar) notFound();
    return <div>{webinar.title}</div>;
}
