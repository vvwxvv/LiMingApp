"use client";

import Image from "next/image";
import { isValidImageSrc } from "@/lib/imageSrc";

/**
 * SafeImage — next/image that silently ignores a malformed src.
 * If the url is not a real image path/url, nothing renders (no crash, no broken
 * image). Use for ANY value that comes from the DB or user input.
 */
export default function SafeImage({ src, alt = "", fallback = null, ...props }) {
  if (!isValidImageSrc(src)) return fallback;
  return <Image src={String(src).trim()} alt={alt} {...props} />;
}
