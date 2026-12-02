/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/**": ["./EVALUATION_SHEET.csv"]
  }
};

export default nextConfig;
