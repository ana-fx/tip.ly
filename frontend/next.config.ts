import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Avatar registrasi dibatasi 2MB di backend; beri sedikit ruang lebih
      // untuk overhead multipart (boundary, header field) supaya tidak
      // mepet ke limit dan malah gagal di request yang masih valid.
      bodySizeLimit: '3mb',
    },
  },
};

export default nextConfig;
