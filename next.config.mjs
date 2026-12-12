/** @type {import('next').NextConfig} */
const nextConfig = {
  // Memungkinkan build pengujian terisolasi dari dev server yang sedang aktif.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
