"use client";
import { Edit2 } from "lucide-react";
/** Pencil edit icon — same glyph the manager collection cards use. */
export default function EditIcon({ size = 22, ...props }) {
  return <Edit2 size={size} aria-hidden="true" focusable="false" {...props} />;
}
