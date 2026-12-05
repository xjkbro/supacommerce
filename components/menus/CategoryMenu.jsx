"use client";
import React, { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";

export default function CategoryMenu({ categories = [] }) {
    const topLevel = categories.filter((cat) => cat.parent == null);
    const recursiveCat = (topCat) => {
        const filtered = categories.filter((cat) => cat.parent == topCat.id);

        if (filtered.length == 0) return <></>;
        else
            return (
                <ul className="menu bg-base-100 w-fit p-0 z-10">
                    {filtered.map((children) => {
                        const childfilter = categories.filter(
                            (cat) => cat.parent == children.id
                        );
                        if (childfilter.length == 0)
                            return (
                                <li key={children.id}>
                                    <Link href={`/categories/${children.slug}`}>
                                        {children.title}
                                    </Link>
                                </li>
                            );
                        else
                            return (
                                <li key={children.id}>
                                    <Link href={`/categories/${children.slug}`}>
                                        {children.title}
                                    </Link>
                                    {recursiveCat(children)}
                                </li>
                            );
                    })}
                </ul>
            );
    };

    return (
        <>
            {topLevel?.map((item) => (
                <li key={item.id}>
                    <Link href={"/categories/" + item.slug}>{item.title}</Link>
                    {recursiveCat(item)}
                </li>
            ))}
        </>
    );
}
