import React from "react";
import Details from "./Details";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";

export default async function Account() {
    const user = await getCurrentUser();

    if (!user) notFound();
    return (
        <>
            <Details user={user} />
        </>
    );
}
