import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
// A build for checks, which stand in for the computer on this device.
const checks = process.env.NEXT_PUBLIC_PHONE_CHECKS === "1";

// The phone page shows someone's tasks, so it runs only this site's own code,
// and can connect only to a computer in a Tailscale network.
const PHONE_POLICY = [
  "default-src 'none'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self'",
  "font-src 'self'",
  `connect-src 'self' https://*.ts.net:*${checks ? " http://127.0.0.1:*" : ""}${dev ? " ws:" : ""}`,
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: "/phone",
        headers: [
          { key: "Content-Security-Policy", value: PHONE_POLICY },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;
