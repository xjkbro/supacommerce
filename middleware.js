import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Rate limiting is optional: it is enabled only when Upstash credentials are configured.
const ratelimit =
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
        ? new Ratelimit({
              redis: new Redis({
                  url: process.env.UPSTASH_REDIS_REST_URL,
                  token: process.env.UPSTASH_REDIS_REST_TOKEN,
              }),
              limiter: Ratelimit.slidingWindow(50, "5 s"),
          })
        : null;

export default async function middleware(req) {
    if (!ratelimit) return NextResponse.next();

    const ip = req.ip ?? "127.0.0.1";
    const { success } = await ratelimit.limit(ip);
    return success ? NextResponse.next() : NextResponse.redirect(new URL("/blocked", req.url));
}

export const config = {
    matcher: [
        /**
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - blocked (the rate-limit page itself)
         */
        "/((?!_next/static|_next/image|favicon.ico|blocked).*)",
    ],
};
