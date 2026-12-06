"use client";
import { LayoutGrid } from "lucide-react";
/** Grid view icon. */
export default function GridIcon({ size = 15, ...props }) {
  return <LayoutGrid size={size} aria-hidden="true" focusable="false" {...props} />;
}
