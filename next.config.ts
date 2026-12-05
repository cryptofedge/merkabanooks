import path from "node:path";
import type { NextConfig } from "next";

// GITHUB_PAGES=true builds a static export served from /merkabanooks (see
// .github/workflows/pages.yml). Static export doesn't support Cache Components,
// and next/image doesn't add basePath to src, so a custom loader does.
const isPagesBuild = process.env.GITHUB_PAGES === "true";
const basePath = isPagesBuild ? "/merkabanooks" : "";

const nextConfig: NextConfig = {
  cacheComponents: !isPagesBuild,
  partialPrefetching: !isPagesBuild,
  ...(isPagesBuild && { output: "export", basePath, trailingSlash: true }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: isPagesBuild ? "true" : "",
  },
  images: isPagesBuild
    ? { loader: "custom", loaderFile: "./src/lib/static-image-loader.ts" }
    : {
        remotePatterns: [
          // Supabase Storage — product photos uploaded from the admin panel.
          { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
        ],
      },
  turbopack: {
    root: path.resolve(__dirname),
    resolveAlias: isPagesBuild ? { "@/lib/catalog-rows": "./src/lib/catalog-rows.static.ts" } : {},
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
