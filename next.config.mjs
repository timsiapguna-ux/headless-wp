/** @type {import('next').NextConfig} */
const wpHost = process.env.NEXT_PUBLIC_WORDPRESS_HOSTNAME || "";

const nextConfig = {
  images: {
    remotePatterns: wpHost
      ? [
          {
            protocol: "https",
            hostname: wpHost,
          },
        ]
      : [],
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
