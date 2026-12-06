"use client";
import { List } from "lucide-react";
/** List view icon. */
export default function ListIcon({ size = 15, ...props }) {
  return <List size={size} aria-hidden="true" focusable="false" {...props} />;
}
