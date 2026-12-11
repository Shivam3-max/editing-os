// Plain JavaScript on purpose: Hostinger's build server has an older glibc, so Next's native
// compiler can't load there and a TypeScript config can't be compiled. Builds use webpack
// (`next build --webpack`) for the same reason; Tailwind runs through postcss.config.mjs.

// Sent with every response. No CSP here: Razorpay Checkout loads scripts and frames from
// several of its own hosts, so a strict policy would need testing against live checkout first.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Serve images as-is: Hostinger's server can't run sharp, so WebP/AVIF conversion returned 503
  // and the logo didn't show. The images are small PNG/JPG files already.
  images: { unoptimized: true },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
