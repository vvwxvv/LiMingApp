"use client";
import { Trash2 } from "lucide-react";
/** Trash delete icon — same glyph the manager collection cards use. */
export default function TrashIcon({ size = 22, ...props }) {
  return <Trash2 size={size} aria-hidden="true" focusable="false" {...props} />;
}
