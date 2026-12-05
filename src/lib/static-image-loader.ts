import type { ImageLoaderProps } from "next/image";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function staticImageLoader({ src }: ImageLoaderProps) {
  return src.startsWith("/") ? `${basePath}${src}` : src;
}
