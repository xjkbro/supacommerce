/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require("@next/bundle-analyzer")({
    enabled: process.env.ANALYZE === "true",
});
const nextConfig = {
    // Self-contained server bundle (.next/standalone) for the Docker image.
    output: "standalone",
    experimental: {
        // The database driver must run as a regular Node module, not be bundled.
        serverComponentsExternalPackages: ["@prisma/adapter-mariadb", "mariadb"],
        serverActions: {
            // Product images and download files are uploaded through Server Actions.
            bodySizeLimit: "50mb",
        },
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "**",
            },
            {
                protocol: "http",
                hostname: "**",
            },
        ],
    },
    env: {
        NEXT_PUBLIC_ENV: "PRODUCTION", //your next configs goes here
    },
    async redirects() {
        return [
            {
                source: "/:slug([a-zA-Z0-9_.+-]*)(.html|.php)",
                destination: "/posts/:slug(\\1)",
                permanent: false,
            },
        ];
    },
};

module.exports = withBundleAnalyzer(nextConfig);
