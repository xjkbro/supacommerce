import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { listCategories } from "@/lib/data/categories";
import StripeProvider from "@/components/providers/stripe-provider";
import Footer from "@/components/Footer";
import NavBar from "@/components/Navbar";
import MobileNav from "@/components/MobileNav";
// import dynamic from "next/dynamic";
// const MobileNav = dynamic(() => import("../components/MobileNav"), {
//     loading: () => <p>Loading...</p>,
// });
// const NavBar = dynamic(() => import("../components/NavBar"), {
//     loading: () => <p>Loading...</p>,
// });
// const Footer = dynamic(() => import("../components/Footer"), {
//     loading: () => <p>Loading...</p>,
// });

// Every page shows the signed-in user and reads MySQL, so nothing is prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata = {
    title: "SupaCommerce",
    description: "A supa way to handle all your commerce needs",
    icons: {
        icon: "/supacommerce-short.svg",
    },
};
import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import Image from "next/image";
import Link from "next/link";

export default async function RootLayout({ children }) {
    const [user, categories] = await Promise.all([getCurrentUser(), listCategories()]);

    return (
        <html lang="en" data-theme="icp">
            <body className="antialiased">
                <StripeProvider>
                    <MobileNav user={user}>
                        <NavBar user={user} categories={categories} />
                        {children}
                        <Footer user={user} />
                    </MobileNav>
                </StripeProvider>
                <Analytics />
                <Link
                    title="Privacy-friendly Web Analytics"
                    href="https://clicky.com/101407041"
                >
                    <Image
                        alt="Clicky"
                        width="1"
                        height="1"
                        src="https://static.getclicky.com/media/links/badge.gif"
                        border="0"
                    />
                </Link>
                <Script
                    async
                    data-id="101407041"
                    src="//static.getclicky.com/js"
                ></Script>
                <noscript>
                    <p>
                        <Image
                            alt="Clicky"
                            width="1"
                            height="1"
                            src="https://in.getclicky.com/101407041ns.gif"
                        />
                    </p>
                </noscript>
            </body>
        </html>
    );
}
