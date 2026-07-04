/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output produces a self-contained server bundle ideal for
  // running on a VPS (or in a small Docker image) without node_modules.
  output: "standalone",
  reactStrictMode: true,
};

export default nextConfig;
