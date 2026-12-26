/**
 * Response headers sent with every page.
 * - X-Frame-Options stops other sites from embedding the app in a frame (clickjacking). Remove it if the site is
 *   meant to be embedded, for example a live demo inside a portfolio page.
 * - A Content-Security-Policy is not set yet: Next.js needs per-request nonces for it, which belongs with the
 *   deployment setup.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
